"use client";

import { useState } from "react";
import { PemasaQr } from "@/komponen/bayar/PemasaQr";
import { UploadResit } from "@/komponen/bayar/UploadResit";
import type { KaedahBayar } from "@/lib/jenis";

export interface InfoBank {
  nama: string;
  noAkaun: string;
  pemegang: string;
}

interface Prop {
  token: string;
  jumlah: string;
  kodRujukan: string;
  bank: InfoBank | null;
  adaQr: boolean;
  minitQr: number;
  catatan: string;
  sudahHantar: boolean;
  kaedahAwal: KaedahBayar | null;
  pautanWa: string;
}

function BarisSalin({ label, nilai, salinNilai }: { label: string; nilai: string; salinNilai?: string }) {
  const [disalin, setDisalin] = useState(false);
  async function salin() {
    try {
      await navigator.clipboard.writeText(salinNilai ?? nilai);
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
        <p className="font-tajuk text-lg font-semibold [overflow-wrap:anywhere]">{nilai}</p>
      </div>
      <button type="button" onClick={salin} className="shrink-0 rounded-full border-2 border-dakwat px-3 py-1 text-xs font-extrabold" aria-label={`Salin ${label}`}>
        {disalin ? "Disalin ✓" : "Salin"}
      </button>
    </div>
  );
}

/** Tab Online Banking / DuitNow QR + upload resit. */
export function PilihanBayar(p: Prop) {
  const pilihan: { kod: KaedahBayar; label: string }[] = [
    ...(p.bank ? [{ kod: "bank" as const, label: "🏦 Online Banking" }] : []),
    ...(p.adaQr ? [{ kod: "duitnow" as const, label: "📱 DuitNow QR" }] : []),
  ];
  const [kaedah, setKaedah] = useState<KaedahBayar>(
    pilihan.find((x) => x.kod === p.kaedahAwal)?.kod ?? pilihan[0]?.kod ?? "bank",
  );

  if (pilihan.length === 0) {
    return (
      <div className="kad text-sm font-semibold">
        Maklumat bayaran sedang dikemas kini. Sila hubungi kami di{" "}
        <a className="underline" href={p.pautanWa} target="_blank" rel="noopener noreferrer">WhatsApp</a>.
      </div>
    );
  }

  return (
    <>
      <div className="kad flex flex-col gap-4">
        <h2 className="text-xl font-bold">Pilih cara bayar</h2>
        <div role="tablist" aria-label="Kaedah bayaran" className="grid grid-cols-2 gap-2 rounded-full bg-latar-2 p-1">
          {pilihan.map((x) => (
            <button
              key={x.kod}
              role="tab"
              type="button"
              aria-selected={kaedah === x.kod}
              onClick={() => setKaedah(x.kod)}
              className={`whitespace-nowrap rounded-full px-2 py-2 text-[13px] font-extrabold ${pilihan.length === 1 ? "col-span-2" : ""} ${kaedah === x.kod ? "bg-dakwat text-white" : "text-dakwat"}`}
            >
              {x.label}
            </button>
          ))}
        </div>

        {kaedah === "bank" && p.bank && (
          <div role="tabpanel" aria-label="Online Banking">
            <BarisSalin label="Bank" nilai={p.bank.nama} />
            <BarisSalin label="No akaun" nilai={p.bank.noAkaun} salinNilai={p.bank.noAkaun.replace(/[^0-9]/g, "")} />
            <BarisSalin label="Nama pemegang" nilai={p.bank.pemegang} />
            <BarisSalin label="Jumlah" nilai={p.jumlah} salinNilai={p.jumlah.replace(/^RM/, "")} />
            <BarisSalin label="Rujukan" nilai={p.kodRujukan} />
          </div>
        )}
        {kaedah === "duitnow" && p.adaQr && (
          <div role="tabpanel" aria-label="DuitNow QR" className="flex flex-col gap-3">
            <p className="text-center text-sm font-semibold">
              Jumlah perlu dibayar: <b className="font-tajuk text-lg">{p.jumlah}</b> · Rujukan: <b>{p.kodRujukan}</b>
            </p>
            <PemasaQr token={p.token} minit={p.minitQr} />
          </div>
        )}
        {p.catatan && <p className="rounded-2xl bg-mentega/60 p-3 text-sm font-semibold">ℹ️ {p.catatan}</p>}
      </div>
      <UploadResit token={p.token} kaedah={kaedah} sudahHantar={p.sudahHantar} pautanWa={p.pautanWa} />
    </>
  );
}
