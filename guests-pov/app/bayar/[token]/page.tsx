import { notFound } from "next/navigation";
import { Logo } from "@/komponen/Logo";
import { PilihanBayar } from "@/komponen/bayar/PilihanBayar";
import { cariPesananIkut, dapatkanPakej, dapatkanTetapanBayaran } from "@/lib/data";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { pautan } from "@/lib/util/persekitaran";
import { formatRinggit, formatTarikh } from "@/lib/util/tarikh";
import { NO_WA_PERNIAGAAN, pautanWhatsApp } from "@/lib/util/whatsapp";

export const metadata = { title: "Bayaran tempahan", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Halaman bayaran customer. Akses = token bayar rahsia (24 aksara). Status bayaran hanya ditukar oleh admin. */
export default async function HalamanBayar({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "token_bayar", token);
  if (!p || p.status === "batal") notFound();
  const pakej = await dapatkanPakej(sb, p.pakej_kod);
  const jumlah = formatRinggit(p.harga_sen);

  const Ringkasan = (
    <dl className="kad grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
      <dt className="font-extrabold text-dakwat-lembut">Tempahan</dt>
      <dd className="text-right font-bold">{p.kod_rujukan}</dd>
      <dt className="font-extrabold text-dakwat-lembut">Majlis</dt>
      <dd className="text-right font-bold [overflow-wrap:anywhere]">{p.tajuk_majlis}</dd>
      <dt className="font-extrabold text-dakwat-lembut">Tarikh</dt>
      <dd className="text-right font-bold">{formatTarikh(p.tarikh_majlis, true)}</dd>
      <dt className="font-extrabold text-dakwat-lembut">Pakej</dt>
      <dd className="text-right font-bold">{pakej.nama}</dd>
      <dt className="border-t border-garis pt-2 font-extrabold">Jumlah</dt>
      <dd className="border-t border-garis pt-2 text-right font-tajuk text-2xl font-semibold" data-ujian="jumlah">{jumlah}</dd>
    </dl>
  );

  if (p.status !== "baru") {
    return (
      <main className="mx-auto flex max-w-md flex-col gap-5 px-4 py-6">
        <Logo kecil />
        <h1 className="text-3xl font-bold">Bayaran telah disahkan ✅</h1>
        <p className="font-semibold text-dakwat-lembut">Terima kasih, {p.nama_customer}! Pautan kad QR & galeri telah dihantar melalui WhatsApp.</p>
        {Ringkasan}
        {p.no_invois && (
          <a className="butang-kedua" href={pautan.invois(token)} target="_blank" rel="noopener noreferrer">
            🧾 Lihat / simpan invois {p.no_invois}
          </a>
        )}
      </main>
    );
  }

  const t = await dapatkanTetapanBayaran(sb);
  const bank = t?.nama_bank && t.no_akaun && t.nama_pemegang ? { nama: t.nama_bank, noAkaun: t.no_akaun, pemegang: t.nama_pemegang } : null;
  const pautanWa = pautanWhatsApp(NO_WA_PERNIAGAAN, `Assalamualaikum, saya dah bayar & upload resit untuk tempahan ${p.kod_rujukan} (${jumlah}). Terima kasih!`);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 px-4 py-6">
      <Logo kecil />
      <div>
        <h1 className="text-3xl font-bold">Invois tempahan 🧾</h1>
        <p className="mt-1 font-semibold text-dakwat-lembut">Hai {p.nama_customer}! Bayar dan upload resit di bawah. Kami hantar kad QR selepas bayaran disahkan.</p>
      </div>
      {Ringkasan}
      <PilihanBayar
        token={token}
        jumlah={jumlah}
        kodRujukan={p.kod_rujukan}
        bank={bank}
        adaQr={!!t?.qr_laluan}
        minitQr={t?.minit_qr ?? 5}
        catatan={t?.catatan ?? ""}
        sudahHantar={!!p.resit_laluan}
        kaedahAwal={p.kaedah_dipilih}
        pautanWa={pautanWa}
      />
    </main>
  );
}
