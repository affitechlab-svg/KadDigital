"use client";

import { useActionState, useState } from "react";
import { janaSemulaPin, tandakanDibayar, type HasilHantar } from "@/app/admin/tindakan";

/**
 * mod "bayar": sahkan bayaran -> aktif -> papar PIN + mesej WhatsApp.
 * mod "semula": jana PIN baharu & hantar semula (PIN lama tidak boleh dipapar — hanya hash disimpan).
 */
export function PanelHantar({ id, mod, namaCustomer }: { id: string; mod: "bayar" | "semula"; namaCustomer: string }) {
  const [hasil, tindakan, sibuk] = useActionState<HasilHantar, FormData>(mod === "bayar" ? tandakanDibayar : janaSemulaPin, { ok: false });
  const [disalin, setDisalin] = useState(false);

  async function salin() {
    if (!hasil.teksWa) return;
    try {
      await navigator.clipboard.writeText(hasil.teksWa);
      setDisalin(true);
    } catch {
      setDisalin(false);
    }
  }

  if (hasil.ok && hasil.teksWa) {
    return (
      <div className="kad flex flex-col gap-4 border-2 border-wa bg-pudina/40">
        <h2 className="text-xl font-bold">✅ {mod === "bayar" ? "Pesanan diaktifkan" : "PIN baharu dijana"}</h2>
        <div className="rounded-2xl bg-permukaan p-4">
          <p className="text-sm font-bold text-dakwat-lembut">PIN galeri (dipaparkan SEKALI sahaja)</p>
          <p className="font-tajuk text-4xl font-bold tracking-[0.3em]">{hasil.pin}</p>
        </div>
        <details>
          <summary className="cursor-pointer font-bold">Lihat mesej yang akan dihantar</summary>
          <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded-2xl bg-permukaan p-4 text-sm">{hasil.teksWa}</pre>
        </details>
        <div className="flex flex-wrap gap-2">
          <a className="butang-wa" href={hasil.pautanWa} target="_blank" rel="noopener noreferrer">Hantar kepada {namaCustomer} via WhatsApp</a>
          <button type="button" className="butang-kedua" onClick={salin}>{disalin ? "Disalin ✓" : "Salin mesej"}</button>
        </div>
        <p className="text-sm font-semibold text-dakwat-lembut">Muat semula halaman ini selepas hantar. PIN tidak akan dipaparkan lagi.</p>
      </div>
    );
  }

  return (
    <form action={tindakan} className="kad flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      {mod === "bayar" ? (
        <>
          <h2 className="text-xl font-bold">💰 Sahkan bayaran</h2>
          <p className="text-sm font-semibold text-dakwat-lembut">Tekan hanya selepas wang diterima. Sistem akan jana pautan upload, galeri & PIN.</p>
          <label className="label" htmlFor="kaedah">Kaedah bayaran</label>
          <select id="kaedah" name="kaedah_bayaran" className="input" defaultValue="DuitNow">
            <option>DuitNow</option>
            <option>Pindahan bank</option>
            <option>Tunai</option>
            <option>Lain-lain</option>
          </select>
          <button className="butang-utama" disabled={sibuk}>{sibuk ? "Memproses…" : "Tandakan dibayar & aktifkan"}</button>
        </>
      ) : (
        <>
          <h2 className="text-xl font-bold">📤 Hantar semula kepada customer</h2>
          <p className="text-sm font-semibold text-dakwat-lembut">PIN lama akan tidak sah. Customer perlu guna PIN baharu.</p>
          <button className="butang-kedua" disabled={sibuk}>{sibuk ? "Menjana…" : "Jana PIN baharu & sediakan mesej"}</button>
        </>
      )}
      {hasil.mesej && <p className="ralat" role="alert">{hasil.mesej}</p>}
    </form>
  );
}
