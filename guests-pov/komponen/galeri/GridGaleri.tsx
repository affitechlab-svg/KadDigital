"use client";

import { useState } from "react";
import type { GambarDipapar } from "@/lib/galeri";

interface Prop {
  token: string;
  gambar: GambarDipapar[];
  slaidMaks: number;
  bilSlaidAwal: number;
}

function masa(iso: string): string {
  return new Date(iso).toLocaleString("ms-MY", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kuala_Lumpur" });
}

export function GridGaleri({ token, gambar, slaidMaks, bilSlaidAwal }: Prop) {
  const [senarai, setSenarai] = useState(gambar);
  const [papar, setPapar] = useState<"semua" | "slaid" | "tersembunyi">("semua");
  const [ralat, setRalat] = useState<string | null>(null);
  const bilSlaid = bilSlaidAwal + senarai.filter((g) => g.dipilih_slaid).length - gambar.filter((g) => g.dipilih_slaid).length;

  async function tukar(g: GambarDipapar, medan: "disembunyi" | "dipilih_slaid") {
    setRalat(null);
    const nilai = !g[medan];
    setSenarai((s) => s.map((x) => (x.id === g.id ? { ...x, [medan]: nilai } : x)));
    const res = await fetch("/api/galeri/kemas", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, id: g.id, medan, nilai }),
    });
    if (!res.ok) {
      const d = (await res.json().catch(() => ({}))) as { ralat?: string };
      setRalat(d.ralat ?? "Gagal kemas kini.");
      setSenarai((s) => s.map((x) => (x.id === g.id ? { ...x, [medan]: !nilai } : x)));
    }
  }

  async function padam(g: GambarDipapar) {
    if (!window.confirm(`Padam gambar daripada ${g.nama_tetamu}? Gambar ini akan dibuang terus dan tidak boleh dikembalikan.`)) return;
    setRalat(null);
    const res = await fetch("/api/galeri/padam", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, id: g.id }),
    }).catch(() => null);
    if (res?.ok) setSenarai((s) => s.filter((x) => x.id !== g.id));
    else setRalat("Gagal memadam gambar. Cuba lagi.");
  }

  const tapis = senarai.filter((g) => (papar === "tersembunyi" ? g.disembunyi : papar === "slaid" ? g.dipilih_slaid : !g.disembunyi));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {(slaidMaks > 0 ? (["semua", "slaid", "tersembunyi"] as const) : (["semua", "tersembunyi"] as const)).map((k) => (
          <button key={k} type="button" onClick={() => setPapar(k)} className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${papar === k ? "border-dakwat bg-dakwat text-white" : "border-garis bg-permukaan"}`}>
            {k === "semua" ? "Semua" : k === "slaid" ? `⭐ Slaid (${bilSlaid}/${slaidMaks})` : "Tersembunyi"}
          </button>
        ))}
      </div>
      {ralat && <p className="ralat" role="alert">{ralat}</p>}
      {tapis.length === 0 ? (
        <p className="kad text-center font-semibold text-dakwat-lembut">Tiada gambar di sini.</p>
      ) : (
        <ul className="columns-2 gap-3 sm:columns-3 lg:columns-4">
          {tapis.map((g) => (
            <li key={g.id} className="mb-3 break-inside-avoid rounded-2xl border border-garis bg-permukaan p-2 shadow-sm">
              <a href={g.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl bg-pic">
                {g.jenis === "video" ? (
                  <video src={g.url} className="w-full" preload="metadata" muted playsInline />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- signed URL Supabase (domain dinamik, tamat 1 jam)
                  <img src={g.urlKecil} alt={g.caption ?? `Gambar daripada ${g.nama_tetamu}`} loading="lazy" className="w-full" />
                )}
              </a>
              <div className="px-1 pt-2">
                {g.caption && <p className="text-sm font-semibold [overflow-wrap:anywhere]">“{g.caption}”</p>}
                <p className="mt-1 text-xs font-bold text-dakwat-lembut">— {g.nama_tetamu} · {masa(g.dicipta_pada)}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {slaidMaks > 0 && g.jenis === "imej" && (
                    <button type="button" onClick={() => tukar(g, "dipilih_slaid")} aria-pressed={g.dipilih_slaid} className={`rounded-full px-2.5 py-1 text-xs font-bold ${g.dipilih_slaid ? "bg-mentega" : "bg-latar-2"}`}>
                      {g.dipilih_slaid ? "⭐ Dalam slaid" : "☆ Slaid"}
                    </button>
                  )}
                  <button type="button" onClick={() => tukar(g, "disembunyi")} className="rounded-full bg-latar-2 px-2.5 py-1 text-xs font-bold">
                    {g.disembunyi ? "👁 Papar" : "🙈 Sembunyi"}
                  </button>
                  <button type="button" onClick={() => padam(g)} aria-label={`Padam gambar daripada ${g.nama_tetamu}`} className="rounded-full bg-latar-2 px-2.5 py-1 text-xs font-bold text-bahaya">
                    🗑️ Padam
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
