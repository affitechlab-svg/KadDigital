"use client";

import { useState } from "react";
import { binaSvgKad, type OpsyenKad } from "@/lib/kad/bina";
import { cssFonTerbenam, muatTurun, svgKePng } from "@/lib/kad/eksport";
import { senaraiFon, urlGoogleFonts } from "@/lib/kad/tema";

type Format = "a6" | "a4" | "svg";

const PILIHAN: { format: Format; label: string; lebar: number }[] = [
  { format: "a6", label: "Kad meja A6 (PNG)", lebar: 1240 }, // 105mm @ 300dpi
  { format: "a4", label: "Standee A4 (PNG)", lebar: 2480 }, // 210mm @ 300dpi
  { format: "svg", label: "SVG (boleh edit)", lebar: 0 },
];

export function ButangMuatTurun({ opsyen, namaAsas }: { opsyen: Omit<OpsyenKad, "cssFon">; namaAsas: string }) {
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
      <div className="flex flex-wrap gap-2">
        {PILIHAN.map((p) => (
          <button key={p.format} type="button" className={p.format === "svg" ? "butang-kedua" : "butang-utama"} disabled={sibuk !== null} onClick={() => jana(p.format, p.lebar)}>
            {sibuk === p.format ? "Menjana…" : `⬇ ${p.label}`}
          </button>
        ))}
      </div>
      {ralat && <p className="ralat" role="alert">{ralat}</p>}
    </div>
  );
}
