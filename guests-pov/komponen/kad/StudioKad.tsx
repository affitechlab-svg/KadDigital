"use client";

import { useState, useTransition } from "react";
import { simpanKad } from "@/app/admin/tindakan";
import { ButangMuatTurun } from "@/komponen/kad/ButangMuatTurun";
import { PratontonKad } from "@/komponen/kad/PratontonKad";
import type { TeksKad, WarnaKad } from "@/lib/jenis";
import { SENARAI_GAYA_QR, type GayaQr } from "@/lib/kad/bina";
import { SENARAI_TEMA, cariTema } from "@/lib/kad/tema";

/**
 * Studio reka kad QR — dikongsi:
 * - mod "admin": /admin/tempahan/[id]/kad, simpan melalui server action (sesi admin + RLS)
 * - mod "customer": /kad/[token], simpan melalui POST /api/kad/simpan (token galeri)
 */
type Prop = {
  bolehTema: boolean;
  temaAwal: string;
  gayaQrAwal: GayaQr;
  warnaAwal: Partial<WarnaKad>;
  teksAwal: Required<TeksKad>;
  urlQr: string;
  namaAsas: string;
} & ({ mod: "admin"; id: string } | { mod: "customer"; token: string });

const LABEL_TEKS: { kunci: keyof TeksKad; label: string; maks: number }[] = [
  { kunci: "atas", label: "Teks atas", maks: 40 },
  { kunci: "tajuk", label: "Tajuk (nama majlis)", maks: 60 },
  { kunci: "bawah", label: "Tarikh & tempat", maks: 60 },
  { kunci: "arahan", label: "Arahan untuk tetamu", maks: 70 },
];

const LABEL_WARNA: { kunci: keyof WarnaKad; label: string }[] = [
  { kunci: "latar", label: "Latar" },
  { kunci: "utama", label: "Teks utama" },
  { kunci: "aksen", label: "Aksen" },
];

/** Ikon kecil 3×3 modul untuk butang pilihan corak QR. */
function IkonGaya({ gaya }: { gaya: GayaQr }) {
  const rx = gaya === "bucu-lembut" ? 0.3 : 0;
  const isi = [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]];
  return (
    <svg viewBox="0 0 3 3" className="h-7 w-7" aria-hidden="true">
      {isi.map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="1" height="1" rx={rx} fill="currentColor" />)}
    </svg>
  );
}

function Seksyen({ tajuk, children }: { tajuk: string; children: React.ReactNode }) {
  return (
    <section className="kad flex flex-col gap-3">
      <h2 className="text-lg font-bold">{tajuk}</h2>
      {children}
    </section>
  );
}

export function StudioKad(p: Prop) {
  const [temaKod, setTemaKod] = useState(p.temaAwal);
  const tema = cariTema(temaKod, p.bolehTema);
  const [gayaQr, setGayaQr] = useState<GayaQr>(p.gayaQrAwal);
  const [warna, setWarna] = useState<WarnaKad>({ ...tema.warna, ...p.warnaAwal });
  const [teks, setTeks] = useState(p.teksAwal);
  const [mesej, setMesej] = useState<{ ok: boolean; teks: string } | null>(null);
  const [menyimpan, mulaSimpan] = useTransition();

  function pilihTema(kod: string) {
    setTemaKod(kod);
    setWarna({ ...cariTema(kod, p.bolehTema).warna });
    setMesej(null);
  }

  function simpan() {
    const data = { tema_kod: tema.kod, gaya_qr: gayaQr, warna, teks_kad: teks };
    mulaSimpan(async () => {
      if (p.mod === "admin") {
        const h = await simpanKad({ id: p.id, ...data });
        setMesej({ ok: h.ok, teks: h.mesej });
        return;
      }
      try {
        const res = await fetch("/api/kad/simpan", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ token: p.token, ...data }),
        });
        const d = (await res.json()) as { mesej?: string; ralat?: string };
        setMesej({ ok: res.ok, teks: (res.ok ? d.mesej : d.ralat) ?? "Ralat tidak dijangka." });
      } catch {
        setMesej({ ok: false, teks: "Tiada sambungan internet. Cuba lagi." });
      }
    });
  }

  const opsyen = { tema, warna, teks, urlQr: p.urlQr, gayaQr };
  const pilihButang = (aktif: boolean) =>
    `flex items-center gap-2 rounded-2xl border-2 p-2 text-left text-sm font-bold ${aktif ? "border-koral bg-pic/40" : "border-garis bg-permukaan"}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="order-2 flex min-w-0 flex-col gap-5 lg:order-1">
        <Seksyen tajuk="1. Tema & hiasan">
          {p.bolehTema ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SENARAI_TEMA.map((t) => (
                <button key={t.kod} type="button" onClick={() => pilihTema(t.kod)} aria-pressed={t.kod === tema.kod} className={pilihButang(t.kod === tema.kod)}>
                  <span className="flex shrink-0 overflow-hidden rounded-lg border border-garis" aria-hidden="true">
                    {[t.warna.latar, t.warna.utama, t.warna.aksen].map((w) => <span key={w} className="h-8 w-3" style={{ background: w }} />)}
                  </span>
                  {t.nama}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm font-semibold text-dakwat-lembut">Pakej Asas guna kad QR ringkas. Naik taraf ke Standard untuk pilih tema & hiasan.</p>
          )}
        </Seksyen>

        <Seksyen tajuk="2. Corak QR">
          <div className="grid grid-cols-2 gap-2">
            {SENARAI_GAYA_QR.map((g) => (
              <button key={g.kod} type="button" onClick={() => setGayaQr(g.kod)} aria-pressed={g.kod === gayaQr} className={pilihButang(g.kod === gayaQr)}>
                <IkonGaya gaya={g.kod} />
                {g.nama}
              </button>
            ))}
          </div>
        </Seksyen>

        <Seksyen tajuk="3. Warna">
          <div className="flex flex-wrap gap-4">
            {LABEL_WARNA.map((w) => (
              <label key={w.kunci} className="flex items-center gap-2 font-bold">
                <input type="color" value={warna[w.kunci]} onChange={(e) => setWarna({ ...warna, [w.kunci]: e.target.value })} className="h-10 w-12 cursor-pointer rounded-lg border border-garis" />
                {w.label}
              </label>
            ))}
            <button type="button" className="text-sm font-bold underline" onClick={() => setWarna({ ...tema.warna })}>Set semula</button>
          </div>
        </Seksyen>

        <Seksyen tajuk="4. Teks">
          {LABEL_TEKS.map((t) => (
            <div key={t.kunci}>
              <label className="label" htmlFor={`t-${t.kunci}`}>{t.label}</label>
              <input id={`t-${t.kunci}`} className="input" maxLength={t.maks} value={teks[t.kunci]} onChange={(e) => setTeks({ ...teks, [t.kunci]: e.target.value })} />
            </div>
          ))}
        </Seksyen>

        <Seksyen tajuk="5. Simpan & muat turun">
          <button type="button" className="butang-utama self-start" onClick={simpan} disabled={menyimpan}>{menyimpan ? "Menyimpan…" : "💾 Simpan reka bentuk"}</button>
          {mesej && <p className={mesej.ok ? "font-bold" : "ralat"} role="status">{mesej.teks}</p>}
          <p className="text-sm font-semibold text-dakwat-lembut">Muat turun mengikut reka yang dipaparkan di pratonton.</p>
          <ButangMuatTurun opsyen={opsyen} namaAsas={p.namaAsas} tunjukSvg={p.mod === "admin"} />
        </Seksyen>
      </div>

      <div className="order-1 lg:sticky lg:top-24 lg:order-2 lg:self-start">
        <PratontonKad opsyen={opsyen} className="mx-auto max-w-[300px] lg:max-w-sm" />
        <p className="mt-3 text-center text-sm font-semibold text-dakwat-lembut">Pratonton dikemas kini serta-merta.</p>
      </div>
    </div>
  );
}
