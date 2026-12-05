import Link from "next/link";
import { notFound } from "next/navigation";
import { batalPesanan } from "@/app/admin/tindakan";
import { LencanaStatus } from "@/komponen/LencanaStatus";
import { KotakInvois } from "@/komponen/admin/KotakInvois";
import { PanelHantar } from "@/komponen/admin/PanelHantar";
import { dapatkanPakej, dapatkanPesanan, dapatkanTetapanBayaran, kiraGambar } from "@/lib/data";
import { BUCKET_BAYARAN } from "@/lib/skema/bayar";
import { skemaId } from "@/lib/skema/pesanan";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";
import { pautan } from "@/lib/util/persekitaran";
import { formatRinggit, formatTarikh } from "@/lib/util/tarikh";

export const metadata = { title: "Butiran tempahan" };

function Baris({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-garis py-2 last:border-0 sm:flex-row sm:gap-4">
      <dt className="w-40 shrink-0 text-sm font-extrabold text-dakwat-lembut">{label}</dt>
      <dd className="min-w-0 font-semibold [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

export default async function ButiranTempahan({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ galeri?: string }>;
}) {
  const { id } = await params;
  const { galeri } = await searchParams;
  if (!skemaId.safeParse(id).success) notFound();
  const sb = await ciptaKlienPelayan();
  const p = await dapatkanPesanan(sb, id);
  if (!p) notFound();
  const pakej = await dapatkanPakej(sb, p.pakej_kod);
  const bilGambar = p.status === "baru" ? 0 : await kiraGambar(sb, p.id);
  const aktif = p.status === "aktif" && p.slug_upload && p.token_galeri;
  const tetapan = p.status === "baru" ? await dapatkanTetapanBayaran(sb) : null;
  const urlResit = p.resit_laluan
    ? (await sb.storage.from(BUCKET_BAYARAN).createSignedUrl(p.resit_laluan, 3600)).data?.signedUrl ?? null
    : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <section className="flex min-w-0 flex-col gap-5">
        <div>
          <Link href="/admin" className="text-sm font-bold text-dakwat-lembut hover:text-dakwat">← Semua tempahan</Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold">{p.tajuk_majlis}</h1>
            <LencanaStatus status={p.status} />
          </div>
          <p className="font-semibold text-dakwat-lembut">{p.kod_rujukan} · {p.jenis_majlis} · {formatTarikh(p.tarikh_majlis, true)}</p>
        </div>

        {aktif && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Statistik label="Gambar diterima" nilai={`${bilGambar}${pakej.had_gambar ? ` / ${pakej.had_gambar}` : ""}`} />
            <Statistik label="Upload ditutup" nilai={formatTarikh(p.upload_tutup_pada!)} />
            <Statistik label="Simpan hingga" nilai={formatTarikh(p.simpan_hingga!)} />
            <Statistik label="Pakej" nilai={`${pakej.nama} ${formatRinggit(p.harga_sen)}`} />
          </div>
        )}

        <dl className="kad">
          <Baris label="Customer">{p.nama_customer}</Baris>
          <Baris label="WhatsApp"><a className="underline" href={`https://wa.me/${p.telefon}`} target="_blank" rel="noopener noreferrer">+{p.telefon}</a></Baris>
          <Baris label="Lokasi">{p.lokasi}</Baris>
          <Baris label="Anggaran tetamu">{p.anggaran_tetamu ?? "—"}</Baris>
          <Baris label="Catatan">{p.catatan ?? "—"}</Baris>
          <Baris label="Bayaran">{p.dibayar_pada ? `${p.kaedah_bayaran} · ${formatTarikh(p.dibayar_pada)}` : "Belum dibayar"}</Baris>
          {p.no_invois && p.token_bayar && (
            <Baris label="Invois"><a className="underline" href={pautan.invois(p.token_bayar)} target="_blank" rel="noopener noreferrer">{p.no_invois}</a></Baris>
          )}
          {p.resit_laluan && urlResit && (
            <Baris label="Resit customer"><a className="underline" href={urlResit} target="_blank" rel="noopener noreferrer">Lihat resit</a></Baris>
          )}
        </dl>

        {aktif && (
          <dl className="kad">
            <Baris label="Pautan upload (QR)"><a className="underline" href={pautan.upload(p.slug_upload!)} target="_blank" rel="noreferrer">{pautan.upload(p.slug_upload!)}</a></Baris>
            <Baris label="Kad untuk customer"><a className="underline" href={pautan.kad(p.token_galeri!)} target="_blank" rel="noreferrer">{pautan.kad(p.token_galeri!)}</a></Baris>
            <Baris label="Galeri">{pautan.galeri(p.token_galeri!)}</Baris>
            {pakej.slaid_maks > 0 && <Baris label="Slaid">{pautan.slaid(p.token_galeri!)}</Baris>}
          </dl>
        )}
      </section>

      <aside className="flex flex-col gap-4">
        {/* PanelHantar SENGAJA di kedudukan yang sama untuk "baru" & "aktif": selepas bayaran
            disahkan halaman dipapar semula, dan keadaan panel (PIN sekali papar) mesti kekal. */}
        {(p.status === "baru" || aktif) && (
          <PanelHantar key="panel-hantar" id={p.id} mod={p.status === "baru" ? "bayar" : "semula"} namaCustomer={p.nama_customer} />
        )}
        {p.status === "baru" && <KotakInvois p={p} pakej={pakej} tetapan={tetapan} urlResit={urlResit} />}
        {p.status === "baru" && (
          <form action={batalPesanan}>
            <input type="hidden" name="id" value={p.id} />
            <button className="butang-bahaya w-full text-sm">Batalkan tempahan</button>
          </form>
        )}
        {aktif && (
          <>
            <Link href={`/admin/tempahan/${p.id}/kad`} className="butang-utama">🎨 Studio kad QR</Link>
            {p.no_invois && p.token_bayar && (
              <a href={pautan.invois(p.token_bayar)} target="_blank" rel="noopener noreferrer" className="butang-kedua">🧾 Invois {p.no_invois}</a>
            )}
            {p.benarkan_sokongan ? (
              <a href={`/api/admin/galeri/${p.id}`} className="butang-kedua">🖼️ Buka galeri ({bilGambar}) · direkod</a>
            ) : (
              <div className="kad text-sm font-semibold" role="status">
                <p className="font-bold">🔐 Galeri peribadi ({bilGambar} gambar)</p>
                <p className="mt-1 text-dakwat-lembut">
                  Tuan rumah belum membenarkan bantuan. Jika perlu, minta mereka hidupkan &ldquo;Benarkan pasukan Guest&apos;s POV
                  lihat galeri&rdquo; dalam <b>Privasi galeri</b>.
                </p>
                {galeri === "tiada-izin" && <p className="ralat">Akses ditolak: tiada kebenaran tuan rumah.</p>}
              </div>
            )}
          </>
        )}
        {(p.status === "tamat" || p.status === "batal") && (
          <p className="kad font-semibold text-dakwat-lembut">Tempahan ini {p.status === "tamat" ? "telah tamat dan fail telah dipadam" : "telah dibatalkan"}.</p>
        )}
      </aside>
    </div>
  );
}

function Statistik({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="kad p-4">
      <p className="text-xs font-extrabold text-dakwat-lembut">{label}</p>
      <p className="font-tajuk text-lg font-semibold">{nilai}</p>
    </div>
  );
}
