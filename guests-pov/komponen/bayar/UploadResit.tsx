"use client";

import { useState } from "react";
import { MAKS_BAIT_RESIT, MIME_RESIT } from "@/lib/skema/bayar";
import { ciptaKlienPelayar } from "@/lib/supabase/pelayar";
import type { KaedahBayar } from "@/lib/jenis";

interface Prop {
  token: string;
  kaedah: KaedahBayar;
  sudahHantar: boolean;
  pautanWa: string;
}

type Tahap = "pilih" | "hantar" | "siap";

/** Upload resit (gambar/PDF ≤5MB): signed upload URL dari server, kemudian sahkan. Status bayaran TIDAK berubah. */
export function UploadResit({ token, kaedah, sudahHantar, pautanWa }: Prop) {
  const [fail, setFail] = useState<File | null>(null);
  const [tahap, setTahap] = useState<Tahap>(sudahHantar ? "siap" : "pilih");
  const [ralat, setRalat] = useState<string | null>(null);

  function pilih(f: File | undefined) {
    setRalat(null);
    if (!f) return setFail(null);
    if (!MIME_RESIT.includes(f.type as (typeof MIME_RESIT)[number])) return setRalat("Hanya gambar (JPG/PNG/WEBP) atau PDF dibenarkan.");
    if (f.size > MAKS_BAIT_RESIT) return setRalat("Fail terlalu besar (maks 5MB).");
    setFail(f);
  }

  async function hantar() {
    if (!fail) return;
    setTahap("hantar");
    setRalat(null);
    try {
      const pos = (url: string, badan: object) =>
        fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(badan) });
      const r1 = await pos("/api/bayar/mula", { token, kaedah, jenis_mime: fail.type, saiz: fail.size });
      const j1 = (await r1.json()) as { laluan?: string; token?: string; ralat?: string };
      if (!r1.ok || !j1.laluan || !j1.token) throw new Error(j1.ralat ?? "Gagal menyediakan upload");
      const u = await ciptaKlienPelayar().storage.from("bayaran").uploadToSignedUrl(j1.laluan, j1.token, fail, { contentType: fail.type });
      if (u.error) throw new Error("Upload gagal. Semak sambungan internet dan cuba lagi.");
      const r2 = await pos("/api/bayar/sah", { token, kaedah, laluan: j1.laluan });
      const j2 = (await r2.json()) as { ok?: boolean; ralat?: string };
      if (!r2.ok || !j2.ok) throw new Error(j2.ralat ?? "Gagal menyimpan resit");
      setTahap("siap");
    } catch (e) {
      setRalat(e instanceof Error ? e.message : "Ralat tidak dijangka");
      setTahap("pilih");
    }
  }

  if (tahap === "siap") {
    return (
      <div className="kad flex flex-col gap-3 border-2 border-wa bg-pudina/40" role="status">
        <p className="text-lg font-bold">✅ Resit diterima</p>
        <p className="text-sm font-semibold">Kami akan sahkan bayaran dan hantar kad QR majlis anda secepat mungkin.</p>
        <a className="butang-wa" href={pautanWa} target="_blank" rel="noopener noreferrer">Beritahu kami di WhatsApp</a>
        <button type="button" className="text-sm font-bold text-dakwat-lembut underline" onClick={() => { setFail(null); setTahap("pilih"); }}>
          Hantar resit lain
        </button>
      </div>
    );
  }

  return (
    <div className="kad flex flex-col gap-3">
      <h2 className="text-xl font-bold">🧾 Upload resit</h2>
      <p className="text-sm font-semibold text-dakwat-lembut">Selepas bayar, upload tangkap layar / resit (gambar atau PDF, maks 5MB).</p>
      <label className="butang-kedua cursor-pointer text-sm">
        📎 {fail ? "Tukar fail" : "Pilih gambar / PDF resit"}
        <input
          aria-label="Fail resit"
          type="file"
          accept={MIME_RESIT.join(",")}
          className="sr-only"
          onChange={(e) => pilih(e.target.files?.[0])}
          disabled={tahap === "hantar"}
        />
      </label>
      {fail && <p className="text-sm font-semibold [overflow-wrap:anywhere]">✔ {fail.name}</p>}
      <button type="button" className="butang-utama" onClick={hantar} disabled={!fail || tahap === "hantar"}>
        {tahap === "hantar" ? "Menghantar…" : "Hantar resit"}
      </button>
      {ralat && <p className="ralat" role="alert">{ralat}</p>}
    </div>
  );
}
