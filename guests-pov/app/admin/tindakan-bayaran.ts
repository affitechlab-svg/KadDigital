"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { dapatkanTetapanBayaran } from "@/lib/data";
import { BUCKET_BAYARAN, MAKS_BAIT_QR, MIME_QR, SAMBUNGAN_BAYAR, skemaTetapanBayaran } from "@/lib/skema/bayar";
import { ralatMedan } from "@/lib/skema/pesanan";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";

/* Dijalankan dengan sesi admin — RLS (eh_admin()) melindungi jadual & bucket 'bayaran'. */

export interface KeadaanTetapan {
  ok?: boolean;
  mesej?: string;
  ralat?: Record<string, string>;
}

export async function simpanTetapanBayaran(_k: KeadaanTetapan, fd: FormData): Promise<KeadaanTetapan> {
  const hasil = skemaTetapanBayaran.safeParse(Object.fromEntries([...fd].filter(([, v]) => typeof v === "string")));
  if (!hasil.success) return { ralat: ralatMedan(hasil.error) };
  const { buang_qr, ...medan } = hasil.data;

  const sb = await ciptaKlienPelayan();
  const lama = await dapatkanTetapanBayaran(sb);
  if (!lama) return { mesej: "Tiada akses ke tetapan bayaran (log masuk sebagai admin)." };
  let qr_laluan = lama.qr_laluan;
  const bucket = sb.storage.from(BUCKET_BAYARAN);

  const fail = fd.get("qr");
  if (fail instanceof File && fail.size > 0) {
    const mime = fail.type as (typeof MIME_QR)[number];
    if (!MIME_QR.includes(mime)) return { ralat: { qr: "Gambar QR mesti JPG, PNG atau WEBP" } };
    if (fail.size > MAKS_BAIT_QR) return { ralat: { qr: "Gambar QR terlalu besar (maks 2MB)" } };
    const laluan = `tetapan/qr-${randomUUID()}.${SAMBUNGAN_BAYAR[mime]}`;
    const { error } = await bucket.upload(laluan, fail, { contentType: mime });
    if (error) return { mesej: `Gagal upload QR: ${error.message}` };
    qr_laluan = laluan;
  } else if (buang_qr === "ya") {
    qr_laluan = null;
  }

  const { error } = await sb
    .from("tetapan_bayaran")
    .update({ ...medan, qr_laluan, dikemas_pada: new Date().toISOString() })
    .eq("id", 1);
  if (error) return { mesej: `Gagal simpan: ${error.message}` };
  if (lama.qr_laluan && lama.qr_laluan !== qr_laluan) await bucket.remove([lama.qr_laluan]);
  revalidatePath("/admin/tetapan");
  return { ok: true, mesej: "Tetapan bayaran disimpan ✅" };
}
