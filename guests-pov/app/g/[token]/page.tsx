import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/komponen/Logo";
import { BorangPin } from "@/komponen/galeri/BorangPin";
import { GridGaleri } from "@/komponen/galeri/GridGaleri";
import { PanelPrivasi } from "@/komponen/galeri/PanelPrivasi";
import { cariPesananIkut, dapatkanPakej } from "@/lib/data";
import { SAIZ_HALAMAN, aksesGaleri, denganUrl } from "@/lib/galeri";
import type { Gambar } from "@/lib/jenis";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { formatSaiz, formatTarikh } from "@/lib/util/tarikh";
import { pecahIkutSaiz } from "@/lib/util/zip";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Galeri majlis" };

export default async function HalamanGaleri({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ halaman?: string }>;
}) {
  const { token } = await params;
  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "token_galeri", token);
  if (!p || (p.status !== "aktif" && p.status !== "tamat")) notFound();

  if (p.status === "tamat") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-5 text-center">
        <p className="text-5xl" aria-hidden="true">📦</p>
        <h1 className="text-2xl font-bold">Galeri telah tamat tempoh</h1>
        <p className="font-semibold text-dakwat-lembut">Gambar untuk {p.tajuk_majlis} telah dipadam selepas tempoh simpanan berakhir.</p>
      </main>
    );
  }
  const akses = await aksesGaleri(token, p.benarkan_sokongan);
  if (!akses) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-5">
        <Logo kecil />
        <BorangPin token={token} tajuk={p.tajuk_majlis} />
      </main>
    );
  }

  const pakej = await dapatkanPakej(sb, p.pakej_kod);
  const { data } = await sb.from("gambar").select("*").eq("pesanan_id", p.id).order("dicipta_pada", { ascending: false });
  const semua = (data ?? []) as Gambar[];
  const halaman = Math.max(1, Number((await searchParams).halaman ?? 1) || 1);
  const jumlahHalaman = Math.max(1, Math.ceil(semua.length / SAIZ_HALAMAN));
  const gambar = await denganUrl(sb, semua.slice((halaman - 1) * SAIZ_HALAMAN, halaman * SAIZ_HALAMAN));
  const dipapar = semua.filter((g) => !g.disembunyi);
  const bahagianZip = pecahIkutSaiz(dipapar);
  const bilUcapan = semua.filter((g) => g.caption).length;
  const { data: log } = await sb
    .from("log_akses_galeri")
    .select("dicipta_pada")
    .eq("pesanan_id", p.id)
    .order("dicipta_pada", { ascending: false })
    .limit(20);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Logo kecil />
          <h1 className="mt-3 text-3xl font-bold">{p.tajuk_majlis}</h1>
          <p className="font-semibold text-dakwat-lembut">
            {semua.length} gambar · {bilUcapan} ucapan · Simpan hingga {formatTarikh(p.simpan_hingga!, true)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {bahagianZip.map((b, i) => (
            <a key={i} href={`/api/galeri/zip?token=${token}&bahagian=${i + 1}`} className="butang-utama text-sm">
              ⬇ ZIP{bahagianZip.length > 1 ? ` ${i + 1}/${bahagianZip.length}` : ""} ({formatSaiz(b.reduce((n, g) => n + g.saiz_bait, 0))})
            </a>
          ))}
          {pakej.slaid_maks > 0 && <Link href={`/s/${token}`} className="butang-kedua text-sm">▶ Slaid skrin dewan</Link>}
        </div>
      </header>

      <PanelPrivasi token={token} jenis={akses} benarkanAwal={p.benarkan_sokongan} logAkses={(log ?? []).map((l) => l.dicipta_pada as string)} />

      {semua.length === 0 ? (
        <div className="kad py-12 text-center">
          <p className="text-5xl" aria-hidden="true">📷</p>
          <p className="mt-2 font-bold">Belum ada gambar. Kongsi kad QR dengan tetamu anda!</p>
        </div>
      ) : (
        <GridGaleri key={halaman} token={token} gambar={gambar} slaidMaks={pakej.slaid_maks} bilSlaidAwal={semua.filter((g) => g.dipilih_slaid).length} />
      )}

      {jumlahHalaman > 1 && (
        <nav className="flex flex-wrap justify-center gap-2" aria-label="Halaman galeri">
          {Array.from({ length: jumlahHalaman }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={`/g/${token}?halaman=${n}`} aria-current={n === halaman ? "page" : undefined} className={`grid h-10 w-10 place-items-center rounded-full border-2 font-bold ${n === halaman ? "border-dakwat bg-dakwat text-white" : "border-garis"}`}>
              {n}
            </Link>
          ))}
        </nav>
      )}
    </main>
  );
}
