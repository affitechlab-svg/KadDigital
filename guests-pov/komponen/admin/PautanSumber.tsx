"use client";

import { useState } from "react";
import { SUMBER_LAZIM } from "@/lib/lead";
import { normalSumber } from "@/lib/util/sumber";

function Baris({ label, url }: { label: string; url: string }) {
  const [disalin, setDisalin] = useState(false);
  async function salin() {
    try {
      await navigator.clipboard.writeText(url);
      setDisalin(true);
      window.setTimeout(() => setDisalin(false), 1500);
    } catch {
      setDisalin(false);
    }
  }
  return (
    <div className="flex items-center justify-between gap-3 border-b border-garis py-2 last:border-0">
      <div className="min-w-0">
        <p className="text-xs font-extrabold text-dakwat-lembut">{label}</p>
        <p className="text-sm font-bold [overflow-wrap:anywhere]">{url}</p>
      </div>
      <button type="button" onClick={salin} className="shrink-0 rounded-full border-2 border-dakwat px-3 py-1 text-xs font-extrabold" aria-label={`Salin pautan ${label}`}>
        {disalin ? "Disalin ✓" : "Salin"}
      </button>
    </div>
  );
}

/** Pautan landing page untuk setiap akaun (?dari=…), supaya admin tahu akaun mana bawa pelawat. */
export function PautanSumber({ urlLanding }: { urlLanding: string | null }) {
  const [nama, setNama] = useState("");
  if (!urlLanding) {
    return <p className="kad font-bold">Tetapkan env <code>ASAL_LANDING</code> (URL landing page) untuk papar pautan setiap akaun.</p>;
  }
  const sendiri = normalSumber(nama, 30, null);
  const url = (s: string) => `${urlLanding}/?dari=${s}`;
  return (
    <details className="kad">
      <summary className="cursor-pointer font-tajuk text-lg font-semibold">🔗 Pautan untuk setiap akaun</summary>
      <p className="mt-2 text-sm font-semibold text-dakwat-lembut">
        Letak pautan ini di bio / post akaun masing-masing. Lawatan & leads akan dikira ikut akaun.
      </p>
      <div className="mt-2">
        {SUMBER_LAZIM.map((s) => <Baris key={s} label={s} url={url(s)} />)}
        {sendiri && <Baris label={`${sendiri} (sendiri)`} url={url(sendiri)} />}
      </div>
      <label className="label mt-3" htmlFor="f-sumber-sendiri">Akaun lain (cth. tiktok-akaun2)</label>
      <input id="f-sumber-sendiri" className="input max-w-xs" value={nama} onChange={(e) => setNama(e.target.value)} maxLength={30} />
    </details>
  );
}
