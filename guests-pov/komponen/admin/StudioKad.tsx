"use client";

import { useState, useTransition } from "react";
import { simpanKad } from "@/app/admin/tindakan";
import { ButangMuatTurun } from "@/komponen/kad/ButangMuatTurun";
import { PratontonKad } from "@/komponen/kad/PratontonKad";
import type { TeksKad, WarnaKad } from "@/lib/jenis";
import { SENARAI_TEMA, cariTema } from "@/lib/kad/tema";

interface Prop {
  id: string;
  bolehTema: boolean;
  temaAwal: string;
  warnaAwal: Partial<WarnaKad>;
  teksAwal: Required<TeksKad>;
  urlQr: string;
  namaAsas: string;
}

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

export function StudioKad(p: Prop) {
  const [temaKod, setTemaKod] = useState(p.temaAwal);
  const tema = cariTema(temaKod, p.bolehTema);
  const [warna, setWarna] = useState<WarnaKad>({ ...tema.warna, ...p.warnaAwal });
  const [teks, setTeks] = useState(p.teksAwal);
  const [mesej, setMesej] = useState<{ ok: boolean; teks: string } | null>(null);
  const [menyimpan, mulaSimpan] = useTransition();

  function pilihTema(kod: string) {
    setTemaKod(kod);
    setWarna({ ...cariTema(kod, p.bolehTema).warna });
  }

  function simpan() {
    mulaSimpan(async () => {
      const h = await simpanKad({ id: p.id, tema_kod: tema.kod, warna, teks_kad: teks });
      setMesej({ ok: h.ok, teks: h.mesej });
    });
  }

  const opsyen = { tema, warna, teks, urlQr: p.urlQr };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="flex min-w-0 flex-col gap-5">
        <section className="kad flex flex-col gap-3">
          <h2 className="text-lg font-bold">1. Tema</h2>
          {p.bolehTema ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SENARAI_TEMA.map((t) => (
                <button
                  key={t.kod}
                  type="button"
                  onClick={() => pilihTema(t.kod)}
                  aria-pressed={t.kod === tema.kod}
                  className={`flex items-center gap-2 rounded-2xl border-2 p-2 text-left text-sm font-bold ${t.kod === tema.kod ? "border-koral bg-pic/40" : "border-garis"}`}
                >
                  <span className="flex shrink-0 overflow-hidden rounded-lg border border-garis" aria-hidden="true">
                    {[t.warna.latar, t.warna.utama, t.warna.aksen].map((w) => <span key={w} className="h-8 w-3" style={{ background: w }} />)}
                  </span>
                  {t.nama}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm font-semibold text-dakwat-lembut">Pakej Asas guna kad QR ringkas. Naik taraf ke Standard untuk pilih tema.</p>
          )}
        </section>

        <section className="kad flex flex-col gap-3">
          <h2 className="text-lg font-bold">2. Warna</h2>
          <div className="flex flex-wrap gap-4">
            {LABEL_WARNA.map((w) => (
              <label key={w.kunci} className="flex items-center gap-2 font-bold">
                <input type="color" value={warna[w.kunci]} onChange={(e) => setWarna({ ...warna, [w.kunci]: e.target.value })} className="h-10 w-12 cursor-pointer rounded-lg border border-garis" />
                {w.label}
              </label>
            ))}
            <button type="button" className="text-sm font-bold underline" onClick={() => setWarna({ ...tema.warna })}>Set semula</button>
          </div>
        </section>

        <section className="kad flex flex-col gap-3">
          <h2 className="text-lg font-bold">3. Teks</h2>
          {LABEL_TEKS.map((t) => (
            <div key={t.kunci}>
              <label className="label" htmlFor={`t-${t.kunci}`}>{t.label}</label>
              <input id={`t-${t.kunci}`} className="input" maxLength={t.maks} value={teks[t.kunci]} onChange={(e) => setTeks({ ...teks, [t.kunci]: e.target.value })} />
            </div>
          ))}
        </section>

        <section className="kad flex flex-col gap-3">
          <h2 className="text-lg font-bold">4. Simpan & muat turun</h2>
          <button type="button" className="butang-kedua self-start" onClick={simpan} disabled={menyimpan}>{menyimpan ? "Menyimpan…" : "💾 Simpan reka bentuk"}</button>
          {mesej && <p className={mesej.ok ? "font-bold" : "ralat"} role="status">{mesej.teks}</p>}
          <p className="text-sm font-semibold text-dakwat-lembut">Simpan dahulu supaya kad di pautan customer sama dengan reka bentuk ini.</p>
          <ButangMuatTurun opsyen={opsyen} namaAsas={p.namaAsas} />
        </section>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <PratontonKad opsyen={opsyen} className="mx-auto max-w-sm" />
        <p className="mt-3 text-center text-sm font-semibold text-dakwat-lembut">Scan QR pratonton dengan telefon untuk uji pautan upload.</p>
      </div>
    </div>
  );
}
