"use client";

import { useEffect, useState } from "react";

interface QrAktif {
  url: string;
  tamatPada: number; // ms epoch
}

function formatMasa(saat: number): string {
  return `${Math.floor(saat / 60)}:${String(saat % 60).padStart(2, "0")}`;
}

/** QR DuitNow dengan pemasa. Bila tamat, QR dikaburkan; customer boleh jana semula (signed URL baharu). */
export function PemasaQr({ token, minit }: { token: string; minit: number }) {
  const [qr, setQr] = useState<QrAktif | null>(null);
  const [baki, setBaki] = useState(0);
  const [sibuk, setSibuk] = useState(false);
  const [ralat, setRalat] = useState<string | null>(null);

  useEffect(() => {
    if (!qr) return;
    const kira = () => setBaki(Math.max(0, Math.ceil((qr.tamatPada - Date.now()) / 1000)));
    kira();
    const id = window.setInterval(kira, 250);
    return () => window.clearInterval(id);
  }, [qr]);

  async function tunjuk() {
    setSibuk(true);
    setRalat(null);
    try {
      const res = await fetch("/api/bayar/qr", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) });
      const j = (await res.json()) as { url?: string; saat?: number; ralat?: string };
      if (!res.ok || !j.url || !j.saat) throw new Error(j.ralat ?? "Gagal memaparkan QR");
      setBaki(j.saat);
      setQr({ url: j.url, tamatPada: Date.now() + j.saat * 1000 });
    } catch (e) {
      setRalat(e instanceof Error ? e.message : "Gagal memaparkan QR");
    } finally {
      setSibuk(false);
    }
  }

  const tamat = !!qr && baki <= 0;

  if (!qr) {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-sm font-semibold text-dakwat-lembut">
          QR akan dipaparkan selama <b>{minit} minit</b>. Sediakan app bank anda dahulu.
        </p>
        <button type="button" className="butang-utama w-full" onClick={tunjuk} disabled={sibuk}>
          {sibuk ? "Menyediakan…" : "Tunjuk QR DuitNow"}
        </button>
        {ralat && <p className="ralat" role="alert">{ralat}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        role="timer"
        aria-live="off"
        className={`rounded-full px-4 py-1 font-tajuk text-lg font-semibold ${tamat ? "bg-garis text-dakwat-lembut" : baki <= 60 ? "bg-koral text-white" : "bg-mentega"}`}
      >
        {tamat ? "QR tamat" : `⏱ ${formatMasa(baki)}`}
      </div>
      <div className="relative w-full max-w-64 overflow-hidden rounded-3xl border border-garis bg-white p-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- signed URL Supabase yang tamat cepat */}
        <img
          src={qr.url}
          alt="QR DuitNow"
          className={`aspect-square w-full object-contain transition ${tamat ? "blur-lg grayscale" : ""}`}
          data-ujian="qr-duitnow"
        />
        {tamat && (
          <div className="absolute inset-0 grid place-items-center bg-white/60 p-4 text-center">
            <p className="font-bold">QR tamat tempoh</p>
          </div>
        )}
      </div>
      {tamat ? (
        <button type="button" className="butang-utama w-full" onClick={tunjuk} disabled={sibuk}>
          {sibuk ? "Menjana…" : "Jana semula QR"}
        </button>
      ) : (
        <>
          <p className="text-center text-sm font-semibold text-dakwat-lembut">
            Scan dengan app bank / e-wallet. Bayar dari telefon yang sama? Simpan QR, kemudian pilih &ldquo;Scan dari galeri&rdquo; dalam app bank.
          </p>
          <a className="butang-kedua w-full text-sm" href={qr.url} download="qr-duitnow-guests-pov" target="_blank" rel="noopener noreferrer">
            ⬇ Simpan QR
          </a>
        </>
      )}
      {ralat && <p className="ralat" role="alert">{ralat}</p>}
    </div>
  );
}
