import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/komponen/Logo";
import { BorangPin } from "@/komponen/galeri/BorangPin";
import { Slaid } from "@/komponen/galeri/Slaid";
import { cariPesananIkut, dapatkanPakej } from "@/lib/data";
import { aksesGaleri, denganUrl } from "@/lib/galeri";
import type { Gambar } from "@/lib/jenis";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Slaid majlis" };

/** Slaid skrin dewan (Premium): gambar yang dipilih tuan rumah (maks pakej.slaid_maks). */
export default async function HalamanSlaid({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "token_galeri", token);
  if (!p || p.status !== "aktif") notFound();
  const pakej = await dapatkanPakej(sb, p.pakej_kod);
  if (pakej.slaid_maks === 0) notFound();

  if (!(await aksesGaleri(token, p.benarkan_sokongan))) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-5">
        <Logo kecil />
        <BorangPin token={token} tajuk={p.tajuk_majlis} />
      </main>
    );
  }

  const { data } = await sb
    .from("gambar")
    .select("*")
    .eq("pesanan_id", p.id)
    .eq("dipilih_slaid", true)
    .eq("disembunyi", false)
    .eq("jenis", "imej")
    .order("dicipta_pada")
    .limit(pakej.slaid_maks);
  const gambar = await denganUrl(sb, (data ?? []) as Gambar[]);

  if (gambar.length === 0) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-5 text-center">
        <p className="text-5xl" aria-hidden="true">⭐</p>
        <h1 className="text-2xl font-bold">Belum ada gambar dipilih</h1>
        <p className="font-semibold text-dakwat-lembut">Pilih sehingga {pakej.slaid_maks} gambar kegemaran dalam galeri (butang ☆ Slaid).</p>
        <Link href={`/g/${token}`} className="butang-utama">Ke galeri</Link>
      </main>
    );
  }

  return <Slaid tajuk={p.tajuk_majlis} item={gambar.map((g) => ({ id: g.id, url: g.url, caption: g.caption, nama: g.nama_tetamu }))} />;
}
