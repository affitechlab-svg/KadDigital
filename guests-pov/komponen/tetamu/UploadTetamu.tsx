"use client";

import { useEffect, useRef, useState } from "react";
import { MAKS_FAIL_SEKALI, MIME_IMEJ, MIME_VIDEO, hadSaiz } from "@/lib/skema/upload";
import { ciptaKlienPelayar } from "@/lib/supabase/pelayar";
import { janaKecil, serentak } from "@/lib/tetamu/kecil";
import { KadPilihan } from "@/komponen/tetamu/KadPilihan";

const BUCKET = "gambar-majlis";

interface Pilihan {
  fail: File;
  url: string;
  caption: string;
}

interface Prop {
  slug: string;
  bolehVideo: boolean;
  bakiImej: number | null;
  bakiVideo: number | null;
}

type Tahap = "pilih" | "hantar" | "siap";

export function UploadTetamu({ slug, bolehVideo, bakiImej, bakiVideo }: Prop) {
  const [pilihan, setPilihan] = useState<Pilihan[]>([]);
  const [nama, setNama] = useState("");
  const [ralat, setRalat] = useState<string | null>(null);
  const [tahap, setTahap] = useState<Tahap>("pilih");
  const [kemajuan, setKemajuan] = useState({ siap: 0, jumlah: 0 });
  const input = useRef<HTMLInputElement>(null);
  const terima = [...MIME_IMEJ, ...(bolehVideo ? MIME_VIDEO : [])];
  const jumlahBaki = bakiImej === null || (bolehVideo && bakiVideo === null) ? null : (bakiImej ?? 0) + (bolehVideo ? bakiVideo ?? 0 : 0);
  const had = Math.min(MAKS_FAIL_SEKALI, jumlahBaki ?? MAKS_FAIL_SEKALI);
  const infoBaki = [
    bakiImej !== null ? `${bakiImej} gambar` : null,
    bolehVideo && bakiVideo !== null ? `${bakiVideo} video` : null,
  ].filter(Boolean).join(" · ");

  // Lepaskan URL pratonton bila komponen ditutup sahaja (bukan setiap kali senarai berubah).
  const semasa = useRef<Pilihan[]>([]);
  semasa.current = pilihan;
  useEffect(() => () => semasa.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  function tambah(senarai: FileList | null) {
    setRalat(null);
    const baru: Pilihan[] = [];
    for (const f of Array.from(senarai ?? [])) {
      const mime = f.type || (f.name.toLowerCase().endsWith(".heic") ? "image/heic" : "");
      if (!terima.includes(mime as (typeof terima)[number])) {
        setRalat(bolehVideo ? "Hanya gambar atau video (MP4/MOV) dibenarkan." : "Hanya fail gambar dibenarkan.");
        continue;
      }
      if (f.size > hadSaiz(mime)) {
        setRalat(`"${f.name}" terlalu besar (maks ${hadSaiz(mime) / 1024 / 1024}MB).`);
        continue;
      }
      baru.push({ fail: mime === f.type ? f : new File([f], f.name, { type: mime }), url: URL.createObjectURL(f), caption: "" });
    }
    const gabung = [...pilihan, ...baru];
    if (gabung.length > had) setRalat(`Maksimum ${had} fail sekali hantar.`);
    gabung.slice(had).forEach((p) => URL.revokeObjectURL(p.url));
    setPilihan(gabung.slice(0, had));
    if (input.current) input.current.value = "";
  }

  function ubahCaption(i: number, v: string) {
    setPilihan((s) => s.map((p, n) => (n === i ? { ...p, caption: v } : p)));
  }

  function buang(i: number) {
    const b = pilihan[i];
    if (b) URL.revokeObjectURL(b.url);
    setPilihan(pilihan.filter((_, n) => n !== i));
  }

  async function hantar(e: React.FormEvent) {
    e.preventDefault();
    if (pilihan.length === 0) return setRalat("Pilih sekurang-kurangnya satu gambar.");
    if (!nama.trim()) return setRalat("Sila tulis nama anda.");
    setRalat(null);
    setTahap("hantar");
    setKemajuan({ siap: 0, jumlah: pilihan.length });
    try {
      const kecil = await Promise.all(pilihan.map((p) => janaKecil(p.fail)));
      const mula = await fetch("/api/upload/mula", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, fail: pilihan.map((p, i) => ({ jenis_mime: p.fail.type, saiz: p.fail.size, ada_kecil: !!kecil[i] })) }),
      });
      const dataMula = (await mula.json()) as { ralat?: string; fail?: { laluan: string; token: string; kecil: { laluan: string; token: string } | null }[] };
      if (!mula.ok || !dataMula.fail) throw new Error(dataMula.ralat ?? "Gagal memulakan upload.");

      const storan = ciptaKlienPelayar().storage.from(BUCKET);
      const disahkan = await serentak(
        dataMula.fail.map((t, i) => async () => {
          const p = pilihan[i]!;
          const u = await storan.uploadToSignedUrl(t.laluan, t.token, p.fail, { contentType: p.fail.type });
          if (u.error) throw new Error("Upload terganggu. Semak sambungan internet dan cuba lagi.");
          let laluanKecil: string | null = null;
          const k = kecil[i];
          if (t.kecil && k) {
            const uk = await storan.uploadToSignedUrl(t.kecil.laluan, t.kecil.token, k, { contentType: "image/jpeg" });
            if (!uk.error) laluanKecil = t.kecil.laluan;
          }
          setKemajuan((s) => ({ ...s, siap: s.siap + 1 }));
          return { laluan: t.laluan, laluan_kecil: laluanKecil, jenis_mime: p.fail.type, saiz: p.fail.size, caption: p.caption.trim() };
        }),
        3,
      );

      const sah = await fetch("/api/upload/sah", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, nama_tetamu: nama.trim(), fail: disahkan }),
      });
      const dataSah = (await sah.json()) as { ralat?: string };
      if (!sah.ok) throw new Error(dataSah.ralat ?? "Gagal menyimpan.");
      setTahap("siap");
      pilihan.forEach((p) => URL.revokeObjectURL(p.url));
      setPilihan([]);
    } catch (err) {
      setRalat(err instanceof Error ? err.message : "Ralat tidak dijangka.");
      setTahap("pilih");
    }
  }

  if (tahap === "siap") {
    return (
      <div className="kad flex flex-col items-center gap-3 py-10 text-center" role="status">
        <p className="text-6xl" aria-hidden="true">💌</p>
        <h2 className="text-2xl font-bold">Terima kasih, {nama}!</h2>
        <p className="font-semibold text-dakwat-lembut">Gambar dan ucapan anda dah sampai kepada tuan rumah.</p>
        <button type="button" className="butang-utama mt-2" onClick={() => setTahap("pilih")}>Hantar gambar lagi</button>
      </div>
    );
  }

  const sibuk = tahap === "hantar";
  return (
    <form onSubmit={hantar} className="flex flex-col gap-4" noValidate>
      <div className="kad">
        <label className="label" htmlFor="nama">Nama anda *</label>
        <input id="nama" className="input" value={nama} onChange={(e) => setNama(e.target.value)} maxLength={60} autoComplete="name" disabled={sibuk} placeholder="cth: Mak Long Ros" />
        <p className="mt-1 text-xs font-semibold text-dakwat-lembut">Nama ini dipaparkan pada semua gambar yang anda hantar.</p>
      </div>

      <div className="kad flex flex-col gap-3">
        <input ref={input} id="pilih-fail" type="file" multiple accept={terima.join(",")} className="sr-only" onChange={(e) => tambah(e.target.files)} disabled={sibuk} />
        {pilihan.length > 0 && (
          <>
            <p className="text-sm font-bold">Tulis caption untuk setiap gambar 💌</p>
            <ul className="flex flex-col gap-2">
              {pilihan.map((p, i) => (
                <KadPilihan
                  key={p.url}
                  url={p.url}
                  jenisMime={p.fail.type}
                  namaFail={p.fail.name}
                  no={i + 1}
                  caption={p.caption}
                  sibuk={sibuk}
                  onCaption={(v) => ubahCaption(i, v)}
                  onBuang={() => buang(i)}
                />
              ))}
            </ul>
          </>
        )}
        <label htmlFor="pilih-fail" className={`butang-kedua cursor-pointer ${sibuk ? "pointer-events-none opacity-50" : ""}`}>
          📷 {pilihan.length ? "Tambah lagi" : bolehVideo ? "Pilih gambar / video" : "Pilih gambar"}
        </label>
        <p className="text-center text-xs font-semibold text-dakwat-lembut">
          Maks {had} fail sekali hantar{infoBaki ? ` · ${infoBaki} lagi untuk majlis ini` : ""}
          {bolehVideo ? " · Video pendek (±15 saat, maks 40MB)" : ""}
        </p>
      </div>

      {ralat && <p className="kad border-bahaya bg-pic/40 font-bold text-bahaya" role="alert">{ralat}</p>}
      {sibuk && (
        <div className="flex flex-col gap-2" role="status" aria-live="polite">
          <div className="h-3 overflow-hidden rounded-full bg-garis">
            <div className="h-full bg-koral transition-all" style={{ width: `${(kemajuan.siap / Math.max(1, kemajuan.jumlah)) * 100}%` }} />
          </div>
          <p className="text-center text-sm font-bold">Menghantar {kemajuan.siap}/{kemajuan.jumlah}… jangan tutup halaman ini</p>
        </div>
      )}
      <button className="butang-utama py-4 text-lg" disabled={sibuk}>{sibuk ? "Menghantar…" : "Hantar 🚀"}</button>
    </form>
  );
}
