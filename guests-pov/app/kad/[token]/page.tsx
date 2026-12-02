import { notFound } from "next/navigation";
import { Logo } from "@/komponen/Logo";
import { StudioKad } from "@/komponen/kad/StudioKad";
import { cariPesananIkut, dapatkanPakej } from "@/lib/data";
import { teksLalai } from "@/lib/kad/bina";
import { SENARAI_TEMA, TEMA_RINGKAS, urlGoogleFonts } from "@/lib/kad/tema";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { pautan } from "@/lib/util/persekitaran";
import { formatTarikh } from "@/lib/util/tarikh";
import { namaFailSelamat } from "@/lib/util/zip";

export const metadata = { title: "Reka kad QR anda" };
export const dynamic = "force-dynamic";

const URL_SEMUA_FON = urlGoogleFonts([...SENARAI_TEMA, TEMA_RINGKAS].flatMap((t) => [t.fonTajuk, t.fonTeks]));

/** Halaman customer: reka & muat turun kad QR. Akses = token galeri rahsia (tiada PIN). */
export default async function HalamanKadCustomer({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "token_galeri", token);
  if (!p || p.status !== "aktif" || !p.slug_upload) notFound();
  const pakej = await dapatkanPakej(sb, p.pakej_kod);
  const urlUpload = pautan.upload(p.slug_upload);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6">
      <link rel="stylesheet" href={URL_SEMUA_FON} />
      <Logo kecil />
      <div>
        <h1 className="text-3xl font-bold">Reka kad QR untuk {p.tajuk_majlis} 🎉</h1>
        <p className="mt-1 font-semibold text-dakwat-lembut">
          Pilih tema, corak QR, warna dan teks. Tekan <b>Simpan</b>, kemudian muat turun dan cetak. Letakkan di meja tetamu,
          pintu masuk atau photobooth.
        </p>
      </div>
      <StudioKad
        mod="customer"
        token={token}
        bolehTema={pakej.kad_tema}
        temaAwal={p.tema_kod}
        gayaQrAwal={p.gaya_qr}
        warnaAwal={p.warna}
        teksAwal={teksLalai({ jenis_majlis: p.jenis_majlis, tajuk_majlis: p.tajuk_majlis, tarikh: formatTarikh(p.tarikh_majlis, true), lokasi: p.lokasi }, p.teks_kad)}
        urlQr={urlUpload}
        namaAsas={`kad-qr-${namaFailSelamat(p.tajuk_majlis)}`}
      />
      <div className="kad text-sm font-semibold">
        <p className="font-tajuk text-base font-semibold">Tip cetakan 🖨️</p>
        <ul className="mt-2 list-disc pl-5 text-dakwat-lembut">
          <li>Kad meja (A6, 10.5 × 14.8 cm): cetak pada kad 250–300gsm.</li>
          <li>Poster berdiri (A4): cetak dan masukkan dalam bingkai akrilik / standee.</li>
          <li>Uji scan QR selepas cetak, sebelum hari majlis.</li>
          <li>
            Pautan upload juga boleh dikongsi terus dalam group WhatsApp: <span className="[overflow-wrap:anywhere]">{urlUpload}</span>
          </li>
        </ul>
      </div>
    </main>
  );
}
