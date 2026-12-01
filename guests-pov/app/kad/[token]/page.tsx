import { notFound } from "next/navigation";
import { Logo } from "@/komponen/Logo";
import { ButangMuatTurun } from "@/komponen/kad/ButangMuatTurun";
import { PratontonKad } from "@/komponen/kad/PratontonKad";
import { cariPesananIkut, dapatkanPakej } from "@/lib/data";
import { teksLalai } from "@/lib/kad/bina";
import { cariTema, senaraiFon, urlGoogleFonts } from "@/lib/kad/tema";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { pautan } from "@/lib/util/persekitaran";
import { formatTarikh } from "@/lib/util/tarikh";
import { namaFailSelamat } from "@/lib/util/zip";

export const metadata = { title: "Kad QR majlis anda" };
export const dynamic = "force-dynamic";

/** Halaman customer: muat turun kad QR (tiada PIN — kad hanya mengandungi pautan upload awam). */
export default async function HalamanKadCustomer({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "token_galeri", token);
  if (!p || p.status !== "aktif" || !p.slug_upload) notFound();
  const pakej = await dapatkanPakej(sb, p.pakej_kod);
  const tema = cariTema(p.tema_kod, pakej.kad_tema);
  const opsyen = {
    tema,
    warna: p.warna,
    teks: teksLalai({ jenis_majlis: p.jenis_majlis, tajuk_majlis: p.tajuk_majlis, tarikh: formatTarikh(p.tarikh_majlis, true), lokasi: p.lokasi }, p.teks_kad),
    urlQr: pautan.upload(p.slug_upload),
  };

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-5 py-8">
      <link rel="stylesheet" href={urlGoogleFonts([...senaraiFon(tema), { keluarga: "Nunito", berat: 800 }])} />
      <Logo kecil />
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold">Kad QR untuk {p.tajuk_majlis} 🎉</h1>
          <p className="font-semibold text-dakwat-lembut">
            Muat turun dan cetak kad ini. Letakkan di meja tetamu, pintu masuk atau photobooth. Tetamu scan, upload gambar dan tulis ucapan untuk anda.
          </p>
          <ButangMuatTurun opsyen={opsyen} namaAsas={`kad-qr-${namaFailSelamat(p.tajuk_majlis)}`} />
          <div className="kad text-sm font-semibold">
            <p className="font-tajuk text-base font-semibold">Tip cetakan 🖨️</p>
            <ul className="mt-2 list-disc pl-5 text-dakwat-lembut">
              <li>Kad meja: cetak PNG A6 (10.5 × 14.8 cm) pada kad 250–300gsm.</li>
              <li>Standee: cetak PNG A4 dan masukkan dalam bingkai akrilik.</li>
              <li>Uji scan QR selepas cetak sebelum hari majlis.</li>
              <li>Pautan upload juga boleh dikongsi terus: <span className="[overflow-wrap:anywhere]">{opsyen.urlQr}</span></li>
            </ul>
          </div>
        </div>
        <PratontonKad opsyen={opsyen} />
      </div>
    </main>
  );
}
