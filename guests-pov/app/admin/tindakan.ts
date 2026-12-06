"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { dapatkanPakej, dapatkanPesanan } from "@/lib/data";
import type { Pesanan } from "@/lib/jenis";
import { ralatMedan, skemaBayaran, skemaId, skemaKad, skemaPesananBaru } from "@/lib/skema/pesanan";
import { BUCKET_GAMBAR } from "@/lib/supabase/pentadbir";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";
import { hashPin, janaPin, janaSlug, janaToken } from "@/lib/util/keselamatan";
import { pautan } from "@/lib/util/persekitaran";
import { formatTarikh, kiraTarikhPesanan } from "@/lib/util/tarikh";
import { binaMesejHantar, pautanWhatsApp } from "@/lib/util/whatsapp";

/* Semua tindakan di sini dijalankan dengan sesi admin (RLS eh_admin()). */

export interface KeadaanBorang {
  ralat?: Record<string, string>;
  mesej?: string;
}

export async function ciptaPesanan(_k: KeadaanBorang, fd: FormData): Promise<KeadaanBorang> {
  const hasil = skemaPesananBaru.safeParse(Object.fromEntries(fd));
  if (!hasil.success) return { ralat: ralatMedan(hasil.error) };

  const sb = await ciptaKlienPelayan();
  const pakej = await dapatkanPakej(sb, hasil.data.pakej_kod);
  const { data, error } = await sb
    .from("pesanan")
    .insert({ ...hasil.data, harga_sen: pakej.harga_sen, token_bayar: janaToken() })
    .select("id")
    .single();
  if (error) return { mesej: `Gagal simpan: ${error.message}` };
  // Tempahan dicipta dari lead (/admin/leads) → tandakan lead itu "jadi tempahan".
  const lead = skemaId.safeParse(fd.get("lead_id"));
  if (lead.success) await sb.from("lead").update({ status: "jadi_tempahan" }).eq("id", lead.data);
  redirect(`/admin/tempahan/${data.id}`);
}

export interface HasilHantar {
  ok: boolean;
  mesej?: string;
  pin?: string;
  teksWa?: string;
  pautanWa?: string;
}

function binaHantar(p: Pesanan, pin: string, adaSlaid: boolean): HasilHantar {
  const teksWa = binaMesejHantar({
    namaCustomer: p.nama_customer,
    kodRujukan: p.kod_rujukan,
    tajukMajlis: p.tajuk_majlis,
    pautanKad: pautan.kad(p.token_galeri!),
    pautanUpload: pautan.upload(p.slug_upload!),
    pautanGaleri: pautan.galeri(p.token_galeri!),
    pin,
    tarikhTutupUpload: formatTarikh(p.upload_tutup_pada!, true),
    tarikhSimpanHingga: formatTarikh(p.simpan_hingga!, true),
    pautanSlaid: adaSlaid ? pautan.slaid(p.token_galeri!) : undefined,
    pautanInvois: p.token_bayar && p.no_invois ? pautan.invois(p.token_bayar) : undefined,
  });
  return { ok: true, pin, teksWa, pautanWa: pautanWhatsApp(p.telefon, teksWa) };
}

/** Sahkan bayaran manual: aktifkan pesanan, jana slug/token/PIN. PIN dipulang SEKALI sahaja. */
export async function tandakanDibayar(_k: HasilHantar, fd: FormData): Promise<HasilHantar> {
  const hasil = skemaBayaran.safeParse(Object.fromEntries(fd));
  if (!hasil.success) return { ok: false, mesej: "Sila pilih kaedah bayaran" };

  const sb = await ciptaKlienPelayan();
  const p = await dapatkanPesanan(sb, hasil.data.id);
  if (!p) return { ok: false, mesej: "Pesanan tidak dijumpai" };
  if (p.status !== "baru") return { ok: false, mesej: "Pesanan ini sudah diproses" };

  const pakej = await dapatkanPakej(sb, p.pakej_kod);
  const pin = janaPin();
  const kemas = {
    status: "aktif" as const,
    dibayar_pada: new Date().toISOString(),
    kaedah_bayaran: hasil.data.kaedah_bayaran,
    slug_upload: janaSlug(),
    token_galeri: janaToken(),
    pin_hash: hashPin(pin),
    ...kiraTarikhPesanan(p.tarikh_majlis, pakej.tempoh_simpan_hari),
  };
  const { data, error } = await sb.from("pesanan").update(kemas).eq("id", p.id).eq("status", "baru").select("*").single();
  if (error) return { ok: false, mesej: `Gagal kemas kini: ${error.message}` };
  // JANGAN revalidatePath di sini: halaman akan dipapar semula dalam status "aktif" dan
  // panel yang memaparkan PIN (sekali sahaja) akan hilang sebelum admin sempat menghantarnya.
  return binaHantar(data as Pesanan, pin, pakej.slaid_maks > 0);
}

/** PIN lama tidak boleh dipapar semula (hanya hash disimpan) — jana yang baharu. */
export async function janaSemulaPin(_k: HasilHantar, fd: FormData): Promise<HasilHantar> {
  const id = skemaId.safeParse(fd.get("id"));
  if (!id.success) return { ok: false, mesej: "ID tidak sah" };
  const sb = await ciptaKlienPelayan();
  const p = await dapatkanPesanan(sb, id.data);
  if (!p || p.status !== "aktif") return { ok: false, mesej: "Pesanan tidak aktif" };
  const pakej = await dapatkanPakej(sb, p.pakej_kod);
  const pin = janaPin();
  const { error } = await sb.from("pesanan").update({ pin_hash: hashPin(pin) }).eq("id", p.id);
  if (error) return { ok: false, mesej: `Gagal kemas kini: ${error.message}` };
  return binaHantar(p, pin, pakej.slaid_maks > 0);
}

export async function batalPesanan(fd: FormData): Promise<void> {
  const id = skemaId.parse(fd.get("id"));
  const sb = await ciptaKlienPelayan();
  await sb.from("pesanan").update({ status: "batal" }).eq("id", id).eq("status", "baru");
  revalidatePath(`/admin/tempahan/${id}`);
  revalidatePath("/admin");
}

export async function simpanKad(input: unknown): Promise<{ ok: boolean; mesej: string }> {
  const hasil = skemaKad.safeParse(input);
  if (!hasil.success) return { ok: false, mesej: Object.values(ralatMedan(hasil.error))[0] ?? "Data tidak sah" };
  const sb = await ciptaKlienPelayan();
  const { id, ...data } = hasil.data;
  const { error } = await sb.from("pesanan").update(data).eq("id", id);
  if (error) return { ok: false, mesej: `Gagal simpan: ${error.message}` };
  revalidatePath(`/admin/tempahan/${id}`);
  return { ok: true, mesej: "Reka bentuk kad disimpan ✅" };
}

/** Tamatkan pesanan yang melepasi tempoh simpanan & padam fail storan mereka. */
export async function prosesTamatTempoh(): Promise<void> {
  const sb = await ciptaKlienPelayan();
  const { data: tamat } = await sb
    .from("pesanan")
    .select("id")
    .eq("status", "aktif")
    .lt("simpan_hingga", new Date().toISOString());
  for (const { id } of tamat ?? []) {
    const { data: fail } = await sb.from("gambar").select("laluan, laluan_kecil").eq("pesanan_id", id);
    const laluan = (fail ?? []).flatMap((f) => [f.laluan as string, f.laluan_kecil as string | null]).filter((l): l is string => !!l);
    for (let i = 0; i < laluan.length; i += 500) {
      await sb.storage.from(BUCKET_GAMBAR).remove(laluan.slice(i, i + 500));
    }
    await sb.from("gambar").delete().eq("pesanan_id", id);
    await sb.from("pesanan").update({ status: "tamat" }).eq("id", id);
  }
  revalidatePath("/admin");
  redirect(`/admin?diproses=${tamat?.length ?? 0}`);
}

export async function logKeluar(): Promise<void> {
  const sb = await ciptaKlienPelayan();
  await sb.auth.signOut();
  redirect("/admin/masuk");
}
