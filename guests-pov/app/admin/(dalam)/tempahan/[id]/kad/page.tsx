import Link from "next/link";
import { notFound } from "next/navigation";
import { StudioKad } from "@/komponen/kad/StudioKad";
import { dapatkanPakej, dapatkanPesanan } from "@/lib/data";
import { teksLalai } from "@/lib/kad/bina";
import { SENARAI_TEMA, TEMA_RINGKAS, urlGoogleFonts } from "@/lib/kad/tema";
import { skemaId } from "@/lib/skema/pesanan";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";
import { pautan } from "@/lib/util/persekitaran";
import { formatTarikh } from "@/lib/util/tarikh";
import { namaFailSelamat } from "@/lib/util/zip";

export const metadata = { title: "Studio kad QR" };

const URL_SEMUA_FON = urlGoogleFonts([...SENARAI_TEMA, TEMA_RINGKAS].flatMap((t) => [t.fonTajuk, t.fonTeks]));

export default async function HalamanStudio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!skemaId.safeParse(id).success) notFound();
  const sb = await ciptaKlienPelayan();
  const p = await dapatkanPesanan(sb, id);
  if (!p) notFound();

  if (p.status !== "aktif" || !p.slug_upload) {
    return (
      <div className="kad mx-auto max-w-md text-center">
        <p className="font-bold">Kad QR hanya boleh dijana selepas bayaran disahkan.</p>
        <Link href={`/admin/tempahan/${p.id}`} className="butang-utama mt-4">← Kembali</Link>
      </div>
    );
  }
  const pakej = await dapatkanPakej(sb, p.pakej_kod);

  return (
    <div className="flex flex-col gap-6">
      <link rel="stylesheet" href={URL_SEMUA_FON} />
      <div>
        <Link href={`/admin/tempahan/${p.id}`} className="text-sm font-bold text-dakwat-lembut hover:text-dakwat">← {p.tajuk_majlis}</Link>
        <h1 className="mt-2 text-3xl font-bold">Studio kad QR</h1>
        <p className="font-semibold text-dakwat-lembut">{p.kod_rujukan} · Pakej {pakej.nama}</p>
      </div>
      <StudioKad
        mod="admin"
        id={p.id}
        gayaQrAwal={p.gaya_qr}
        bolehTema={pakej.kad_tema}
        temaAwal={p.tema_kod}
        warnaAwal={p.warna}
        teksAwal={teksLalai({ jenis_majlis: p.jenis_majlis, tajuk_majlis: p.tajuk_majlis, tarikh: formatTarikh(p.tarikh_majlis, true), lokasi: p.lokasi }, p.teks_kad)}
        urlQr={pautan.upload(p.slug_upload)}
        namaAsas={`kad-qr-${namaFailSelamat(p.tajuk_majlis)}`}
      />
    </div>
  );
}
