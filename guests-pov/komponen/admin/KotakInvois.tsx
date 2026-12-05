import Link from "next/link";
import type { Pakej, Pesanan, TetapanBayaran } from "@/lib/jenis";
import { tetapanLengkap } from "@/lib/data";
import { pautan } from "@/lib/util/persekitaran";
import { formatRinggit, formatTarikh } from "@/lib/util/tarikh";
import { binaMesejInvois, pautanWhatsApp } from "@/lib/util/whatsapp";

interface Prop {
  p: Pesanan;
  pakej: Pakej;
  tetapan: TetapanBayaran | null;
  urlResit: string | null;
}

/** Status "baru": hantar invois (WhatsApp) + lihat resit yang diupload customer. */
export function KotakInvois({ p, pakej, tetapan, urlResit }: Prop) {
  if (!p.token_bayar) return null;
  const lengkap = tetapanLengkap(tetapan);
  const adaBank = !!tetapan?.nama_bank && !!tetapan.no_akaun && !!tetapan.nama_pemegang;
  const teks = binaMesejInvois({
    namaCustomer: p.nama_customer,
    kodRujukan: p.kod_rujukan,
    tajukMajlis: p.tajuk_majlis,
    tarikhMajlis: formatTarikh(p.tarikh_majlis, true),
    namaPakej: pakej.nama,
    jumlah: formatRinggit(p.harga_sen),
    pautanBayar: pautan.bayar(p.token_bayar),
    bank: adaBank ? { nama: tetapan.nama_bank, noAkaun: tetapan.no_akaun, pemegang: tetapan.nama_pemegang } : undefined,
    adaQr: !!tetapan?.qr_laluan,
  });

  return (
    <div className="kad flex flex-col gap-3">
      <h2 className="text-xl font-bold">💳 Invois & bayaran</h2>
      <p className="text-sm font-semibold">
        Jumlah: <b className="font-tajuk text-lg">{formatRinggit(p.harga_sen)}</b> · {pakej.nama}
      </p>
      {!lengkap && (
        <p className="ralat" role="alert">
          Tetapan bayaran belum diisi. <Link className="underline" href="/admin/tetapan">Isi akaun bank / QR DuitNow</Link> dahulu.
        </p>
      )}
      {p.resit_laluan ? (
        <div className="rounded-2xl border-2 border-wa bg-pudina/40 p-3 text-sm font-semibold">
          <p className="font-bold">🧾 Resit diterima</p>
          <p className="text-dakwat-lembut">
            {p.kaedah_dipilih === "duitnow" ? "DuitNow QR" : "Online Banking"} · {p.resit_dihantar_pada ? formatTarikh(p.resit_dihantar_pada) : ""}
          </p>
          {urlResit && !p.resit_laluan.endsWith(".pdf") && (
            <a href={urlResit} target="_blank" rel="noopener noreferrer" className="mt-2 block overflow-hidden rounded-xl border border-garis bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element -- signed URL Supabase (1 jam) */}
              <img src={urlResit} alt="Resit bayaran customer" className="max-h-96 w-full object-contain" />
            </a>
          )}
          {urlResit && (
            <a className="mt-1 inline-block underline" href={urlResit} target="_blank" rel="noopener noreferrer">
              {p.resit_laluan.endsWith(".pdf") ? "Buka resit (PDF)" : "Lihat resit saiz penuh"}
            </a>
          )}
          <p className="mt-1 text-xs">Semak wang masuk di akaun bank, kemudian tekan &ldquo;Tandakan dibayar&rdquo;.</p>
        </div>
      ) : (
        <p className="text-sm font-semibold text-dakwat-lembut">Belum ada resit daripada customer.</p>
      )}
      <a className="butang-wa" href={pautanWhatsApp(p.telefon, teks)} target="_blank" rel="noopener noreferrer">
        Hantar invois via WhatsApp
      </a>
      <a className="butang-kedua text-sm" href={pautan.bayar(p.token_bayar)} target="_blank" rel="noreferrer">
        Buka halaman bayaran
      </a>
      <details>
        <summary className="cursor-pointer text-sm font-bold">Lihat mesej invois</summary>
        <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded-2xl bg-latar-2 p-3 text-sm">{teks}</pre>
      </details>
    </div>
  );
}
