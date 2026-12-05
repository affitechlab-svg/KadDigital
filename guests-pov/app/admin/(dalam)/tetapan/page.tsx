import { BorangTetapanBayaran } from "@/komponen/admin/BorangTetapanBayaran";
import { dapatkanTetapanBayaran } from "@/lib/data";
import { BUCKET_BAYARAN } from "@/lib/skema/bayar";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";

export const metadata = { title: "Tetapan bayaran" };

export default async function HalamanTetapan() {
  const sb = await ciptaKlienPelayan();
  const tetapan = await dapatkanTetapanBayaran(sb);
  if (!tetapan) return <p className="ralat">Tetapan bayaran tidak dijumpai.</p>;
  const urlQr = tetapan.qr_laluan
    ? (await sb.storage.from(BUCKET_BAYARAN).createSignedUrl(tetapan.qr_laluan, 3600)).data?.signedUrl ?? null
    : null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">💳 Tetapan bayaran</h1>
        <p className="font-semibold text-dakwat-lembut">
          Maklumat ini dipaparkan kepada customer di halaman bayaran dan dalam invois WhatsApp.
        </p>
      </div>
      <BorangTetapanBayaran tetapan={tetapan} urlQr={urlQr} />
    </div>
  );
}
