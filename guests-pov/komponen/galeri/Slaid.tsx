"use client";

import { useCallback, useEffect, useState } from "react";

interface ItemSlaid {
  id: string;
  url: string;
  caption: string | null;
  nama: string;
}

const SAAT = 7;

export function Slaid({ item, tajuk }: { item: ItemSlaid[]; tajuk: string }) {
  const [i, setI] = useState(0);
  const [main, setMain] = useState(true);
  const n = item.length;
  const seterusnya = useCallback(() => setI((x) => (x + 1) % n), [n]);
  const sebelum = useCallback(() => setI((x) => (x - 1 + n) % n), [n]);

  useEffect(() => {
    if (!main || n < 2) return;
    const t = setInterval(seterusnya, SAAT * 1000);
    return () => clearInterval(t);
  }, [main, n, seterusnya]);

  useEffect(() => {
    function kekunci(e: KeyboardEvent) {
      if (e.key === "ArrowRight") seterusnya();
      else if (e.key === "ArrowLeft") sebelum();
      else if (e.key === " ") setMain((m) => !m);
    }
    window.addEventListener("keydown", kekunci);
    return () => window.removeEventListener("keydown", kekunci);
  }, [seterusnya, sebelum]);

  async function skrinPenuh() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      /* pelayar tidak benarkan — abaikan */
    }
  }

  const semasa = item[i];
  if (!semasa) return null;

  return (
    <div className="fixed inset-0 flex flex-col bg-black text-white">
      {/* Pra-muat gambar seterusnya */}
      {item[(i + 1) % n] && <link rel="preload" as="image" href={item[(i + 1) % n]!.url} />}
      <div className="relative min-h-0 flex-1">
        {/* eslint-disable-next-line @next/next/no-img-element -- signed URL Supabase */}
        <img key={semasa.id} src={semasa.url} alt={semasa.caption ?? ""} className="absolute inset-0 h-full w-full animate-[pudar_0.8s_ease] object-contain" />
      </div>
      <div className="flex items-end justify-between gap-6 bg-gradient-to-t from-black via-black/80 to-transparent px-8 pb-6 pt-10">
        <div className="min-w-0">
          {semasa.caption && <p className="font-tajuk text-[clamp(1.2rem,2.6vw,2.4rem)] font-semibold leading-tight [overflow-wrap:anywhere]">“{semasa.caption}”</p>}
          <p className="mt-1 text-[clamp(0.9rem,1.4vw,1.3rem)] font-bold text-white/75">— {semasa.nama}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-tajuk text-lg font-semibold">{tajuk}</p>
          <p className="text-sm font-bold text-white/60">{i + 1} / {n} · 📸 guest&apos;s pov</p>
        </div>
      </div>
      <div className="absolute right-4 top-4 flex gap-2 opacity-30 transition-opacity hover:opacity-100 focus-within:opacity-100">
        <button type="button" onClick={sebelum} className="rounded-full bg-white/20 px-4 py-2 font-bold" aria-label="Sebelum">◀</button>
        <button type="button" onClick={() => setMain((m) => !m)} className="rounded-full bg-white/20 px-4 py-2 font-bold">{main ? "⏸ Jeda" : "▶ Main"}</button>
        <button type="button" onClick={seterusnya} className="rounded-full bg-white/20 px-4 py-2 font-bold" aria-label="Seterusnya">▶</button>
        <button type="button" onClick={skrinPenuh} className="rounded-full bg-white/20 px-4 py-2 font-bold">⛶ Skrin penuh</button>
      </div>
    </div>
  );
}
