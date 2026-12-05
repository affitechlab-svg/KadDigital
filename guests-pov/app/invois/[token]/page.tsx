import { notFound } from "next/navigation";
import { ButangCetak } from "@/komponen/invois/ButangCetak";
import { cariPesananIkut, dapatkanPakej, dapatkanTetapanBayaran } from "@/lib/data";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { formatTarikh } from "@/lib/util/tarikh";

export const metadata = { title: "Invois", robots: { index: false } };
export const dynamic = "force-dynamic";

const wang = (sen: number) => (sen / 100).toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Meta({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-black/20 py-1 sm:block sm:border-0 sm:py-0">
      <dt className="text-[11px] font-bold uppercase tracking-wider text-black/60">{label}</dt>
      <dd className="font-bold">{nilai}</dd>
    </div>
  );
}

/** Invois hitam putih (A4). Akses = token bayar rahsia; hanya selepas bayaran disahkan admin. */
export default async function HalamanInvois({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "token_bayar", token);
  if (!p || !p.no_invois || !p.invois_pada || (p.status !== "aktif" && p.status !== "tamat")) notFound();
  const [pakej, t] = await Promise.all([dapatkanPakej(sb, p.pakej_kod), dapatkanTetapanBayaran(sb)]);
  const nama = t?.nama_perniagaan || "Guest's POV";

  return (
    <main className="min-h-dvh bg-neutral-200 px-3 py-6 font-[Helvetica,Arial,sans-serif] text-black print:bg-white print:p-0">
      <style>{"@page { size: A4; margin: 14mm; } @media print { body { background: #fff !important; } }"}</style>
      <div className="mx-auto mb-4 flex max-w-[210mm] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <p className="text-sm font-semibold">Simpan invois ini untuk rekod anda. Pilih &ldquo;Simpan sebagai PDF&rdquo; dalam dialog cetak.</p>
        <ButangCetak />
      </div>

      <article className="mx-auto flex max-w-[210mm] flex-col gap-7 bg-white p-6 text-[13px] leading-snug shadow-lg sm:p-10 print:max-w-none print:p-0 print:shadow-none" aria-label={`Invois ${p.no_invois}`}>
        <header className="flex flex-col gap-5 border-b-4 border-black pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-2xl font-black tracking-tight">{nama}</p>
            {t?.no_ssm && <p>No. Pendaftaran: {t.no_ssm}</p>}
            {t?.alamat && <p className="whitespace-pre-line">{t.alamat}</p>}
            {(t?.telefon || t?.emel) && <p>{[t?.telefon && `Tel: ${t.telefon}`, t?.emel].filter(Boolean).join(" · ")}</p>}
          </div>
          <div className="sm:text-right">
            <p className="text-4xl font-black tracking-[0.2em]">INVOIS</p>
            <p className="mt-2 inline-block border-2 border-black px-3 py-0.5 text-sm font-black tracking-[0.3em]">DIBAYAR</p>
          </div>
        </header>

        <section className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-black/60">Dibilkan kepada</p>
            <p className="mt-1 text-base font-bold">{p.nama_customer}</p>
            <p>+{p.telefon}</p>
          </div>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
            <Meta label="No. invois" nilai={p.no_invois} />
            <Meta label="Tarikh invois" nilai={formatTarikh(p.invois_pada, true)} />
            <Meta label="No. tempahan" nilai={p.kod_rujukan} />
            <Meta label="Kaedah bayaran" nilai={p.kaedah_bayaran ?? "—"} />
          </dl>
        </section>

        <table className="w-full border-collapse">
          <thead>
            <tr className="border-y-2 border-black text-left text-[11px] uppercase tracking-wider">
              <th className="w-8 py-2 pr-2">Bil</th>
              <th className="py-2 pr-2">Perkara</th>
              <th className="hidden py-2 pr-2 text-right sm:table-cell">Kuantiti</th>
              <th className="hidden py-2 pr-2 text-right sm:table-cell">Harga (RM)</th>
              <th className="py-2 text-right">Jumlah (RM)</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-black/30 align-top">
              <td className="py-3 pr-2">1</td>
              <td className="py-3 pr-2">
                <p className="font-bold">Guest&apos;s POV — Pakej {pakej.nama}</p>
                <p className="text-black/70">
                  Photobook digital oleh tetamu: {p.tajuk_majlis} ({p.jenis_majlis}), {formatTarikh(p.tarikh_majlis, true)}, {p.lokasi}
                </p>
              </td>
              <td className="hidden py-3 pr-2 text-right sm:table-cell">1</td>
              <td className="hidden py-3 pr-2 text-right sm:table-cell">{wang(p.harga_sen)}</td>
              <td className="py-3 text-right font-bold">{wang(p.harga_sen)}</td>
            </tr>
          </tbody>
        </table>

        <dl className="ml-auto grid w-full max-w-72 grid-cols-2 gap-y-1">
          <dt>Jumlah kecil</dt>
          <dd className="text-right">RM {wang(p.harga_sen)}</dd>
          <dt className="border-t-2 border-black pt-1 text-base font-black">JUMLAH</dt>
          <dd className="border-t-2 border-black pt-1 text-right text-base font-black" data-ujian="jumlah-invois">RM {wang(p.harga_sen)}</dd>
          <dt>Dibayar{p.dibayar_pada ? ` (${formatTarikh(p.dibayar_pada)})` : ""}</dt>
          <dd className="text-right">RM {wang(p.harga_sen)}</dd>
          <dt className="font-bold">Baki</dt>
          <dd className="text-right font-bold">RM 0.00</dd>
        </dl>

        <footer className="mt-4 flex flex-col gap-1 border-t border-black/30 pt-4 text-[11px] text-black/70">
          {t?.nota_cukai && <p className="font-bold text-black">{t.nota_cukai}</p>}
          <p>Invois ini dijana oleh komputer. Tiada tandatangan diperlukan.</p>
          <p>Terima kasih kerana memilih {nama}.</p>
        </footer>
      </article>
    </main>
  );
}
