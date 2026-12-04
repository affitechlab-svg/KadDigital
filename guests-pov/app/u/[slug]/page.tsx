import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Logo } from "@/komponen/Logo";
import { UploadTetamu } from "@/komponen/tetamu/UploadTetamu";
import { bakiMedia, cariPesananIkut, dapatkanPakej } from "@/lib/data";
import { cariTema } from "@/lib/kad/tema";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { formatTarikh } from "@/lib/util/tarikh";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kongsi gambar & ucapan" };

function Keadaan({ ikon, tajuk, teks }: { ikon: string; tajuk: string; teks: string }) {
  return (
    <div className="kad flex flex-col items-center gap-2 py-10 text-center">
      <p className="text-5xl" aria-hidden="true">{ikon}</p>
      <h2 className="text-2xl font-bold">{tajuk}</h2>
      <p className="font-semibold text-dakwat-lembut">{teks}</p>
    </div>
  );
}

export default async function HalamanTetamu({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "slug_upload", slug);
  if (!p) notFound();
  const pakej = await dapatkanPakej(sb, p.pakej_kod);
  const tema = cariTema(p.tema_kod, pakej.kad_tema);
  const warna = { ...tema.warna, ...p.warna };

  let isi: React.ReactNode;
  if (p.status === "baru") {
    isi = <Keadaan ikon="⏳" tajuk="Belum dibuka" teks="Pautan upload untuk majlis ini belum diaktifkan. Sila cuba lagi kemudian." />;
  } else if (p.status !== "aktif" || !p.upload_tutup_pada || Date.now() > Date.parse(p.upload_tutup_pada)) {
    isi = <Keadaan ikon="🔒" tajuk="Upload telah ditutup" teks="Terima kasih kerana meraikan majlis ini bersama tuan rumah!" />;
  } else {
    const baki = await bakiMedia(sb, pakej, p.id);
    const penuh = baki.imej === 0 && (baki.video === 0 || !baki.bolehVideo);
    isi =
      penuh ? (
        <Keadaan ikon="📸" tajuk="Galeri sudah penuh" teks="Had gambar untuk majlis ini telah dicapai. Terima kasih!" />
      ) : (
        <UploadTetamu slug={slug} bolehVideo={baki.bolehVideo} bakiImej={baki.imej} bakiVideo={baki.video} />
      );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-5 px-4 py-6">
      <header
        className="flex flex-col items-center gap-1 rounded-3xl px-5 py-8 text-center"
        style={{ background: warna.latar, color: warna.utama, border: `2px solid ${warna.aksen}` }}
      >
        <p className="text-sm font-extrabold" style={{ color: warna.aksen }}>{p.jenis_majlis}</p>
        <h1 className="text-3xl font-bold [overflow-wrap:anywhere]">{p.tajuk_majlis}</h1>
        <p className="text-sm font-bold opacity-80">{formatTarikh(p.tarikh_majlis, true)} · {p.lokasi}</p>
        <p className="mt-3 font-semibold">Kongsi gambar & ucapan anda untuk tuan rumah 📸💌</p>
      </header>
      {isi}
      <footer className="mt-auto flex flex-col items-center gap-1 pt-4 text-xs font-semibold text-dakwat-lembut">
        <Logo kecil />
        <p>Gambar dihantar terus kepada tuan rumah sahaja. Tetamu lain tidak boleh melihatnya.</p>
      </footer>
    </main>
  );
}
