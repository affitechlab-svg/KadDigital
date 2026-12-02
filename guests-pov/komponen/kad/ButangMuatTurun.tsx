"use client";

import { useState } from "react";
import { binaSvgKad, type OpsyenKad } from "@/lib/kad/bina";
import { cssFonTerbenam, muatTurun, svgKePng } from "@/lib/kad/eksport";
import { senaraiFon, urlGoogleFonts } from "@/lib/kad/tema";

type Format = "a6" | "a4" | "svg";

const PILIHAN: { format: Format; label: string; nota: string; lebar: number }[] = [
  { format: "a6", label: "Kad meja (A6)", nota: "Untuk letak di meja tetamu · PNG", lebar: 1240 }, // 105mm @ 300dpi
  { format: "a4", label: "Poster berdiri (A4)", nota: "Untuk bingkai / standee di pintu masuk · PNG", lebar: 2480 }, // 210mm @ 300dpi
  { format: "svg", label: "SVG (untuk pereka grafik)", nota: "Perlu perisian seperti Illustrator / Inkscape", lebar: 0 },
];

export function ButangMuatTurun({
  opsyen,
  namaAsas,
  tunjukSvg = false,
}: {
  opsyen: Omit<OpsyenKad, "cssFon">;
  namaAsas: string;
  tunjukSvg?: boolean;
}) {
  const [sibuk, setSibuk] = useState<Format | null>(null);
  const [ralat, setRalat] = useState<string | null>(null);

  async function jana(format: Format, lebar: number) {
    setSibuk(format);
    setRalat(null);
    try {
      if (format === "svg") {
        muatTurun(new Blob([binaSvgKad(opsyen)], { type: "image/svg+xml" }), `${namaAsas}.svg`);
        return;
      }
      const urlCss = urlGoogleFonts([...senaraiFon(opsyen.tema), { keluarga: "Nunito", berat: 800 }]);
      let cssFon = "";
      try {
        cssFon = await cssFonTerbenam(urlCss);
      } catch {
        setRalat("Fon tidak dapat dimuatkan — kad dijana dengan fon asas.");
      }
      const png = await svgKePng(binaSvgKad({ ...opsyen, cssFon }), lebar);
      muatTurun(png, `${namaAsas}-${format.toUpperCase()}.png`);
    } catch (e) {
      setRalat(e instanceof Error ? e.message : "Gagal jana fail");
    } finally {
      setSibuk(null);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="grid gap-2 sm:grid-cols-2">
        {PILIHAN.filter((p) => tunjukSvg || p.format !== "svg").map((p) => (
          <button
            key={p.format}
            type="button"
            disabled={sibuk !== null}
            onClick={() => jana(p.format, p.lebar)}
            className="flex items-center gap-3 rounded-2xl border-2 border-garis bg-permukaan p-3 text-left transition-colors hover:border-koral disabled:opacity-50"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-latar-2 text-lg" aria-hidden="true">⬇</span>
            <span className="min-w-0">
              <span className="block font-tajuk font-semibold">{sibuk === p.format ? "Menjana…" : p.label}</span>
              <span className="block text-xs font-semibold text-dakwat-lembut">{p.nota}</span>
            </span>
          </button>
        ))}
      </div>
      {ralat && <p className="ralat" role="alert">{ralat}</p>}
    </div>
  );
}
