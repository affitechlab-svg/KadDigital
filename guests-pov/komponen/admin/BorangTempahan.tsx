"use client";

import { useActionState, useRef, useState } from "react";
import { ciptaPesanan, type KeadaanBorang } from "@/app/admin/tindakan";
import type { Pakej } from "@/lib/jenis";
import { formatRinggit } from "@/lib/util/tarikh";
import { huraiMesejTempahan, type HasilHurai } from "@/lib/util/whatsapp";

const JENIS = ["Perkahwinan", "Pertunangan", "Aqiqah", "Hari jadi", "Majlis korporat", "Konvokesyen", "Reunion", "Rumah terbuka", "Lain-lain"];

function Medan({ nama, label, ralat, children }: { nama: string; label: string; ralat?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col">
      <label className="label" htmlFor={`f-${nama}`}>{label}</label>
      {children}
      {ralat && <p className="ralat">{ralat}</p>}
    </div>
  );
}

export function BorangTempahan({ pakej, awal, leadId }: { pakej: Pakej[]; awal?: HasilHurai; leadId?: string }) {
  const [keadaan, tindakan, sibuk] = useActionState<KeadaanBorang, FormData>(ciptaPesanan, {});
  const [nilai, setNilai] = useState<HasilHurai>({ pakej_kod: "popular", ...awal });
  const [kunciBorang, setKunciBorang] = useState(0);
  const [infoHurai, setInfoHurai] = useState<string | null>(null);
  const tampal = useRef<HTMLTextAreaElement>(null);
  const r = keadaan.ralat ?? {};

  function hurai() {
    const h = huraiMesejTempahan(tampal.current?.value ?? "");
    const bil = Object.keys(h).length;
    setInfoHurai(bil ? `${bil} medan diisi daripada mesej. Sila semak sebelum simpan.` : "Format mesej tidak dikenali.");
    if (bil) {
      setNilai({ pakej_kod: "popular", ...h });
      setKunciBorang((k) => k + 1); // set semula defaultValue
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <details className="kad" open>
        <summary className="cursor-pointer font-tajuk text-lg font-semibold">📋 Tampal mesej WhatsApp</summary>
        <div className="mt-3 flex flex-col gap-3">
          <textarea ref={tampal} className="input min-h-36 font-mono text-sm" placeholder="*TEMPAHAN BAHARU — Guest's POV* …" aria-label="Mesej tempahan WhatsApp" />
          <button type="button" className="butang-kedua self-start" onClick={hurai}>Isi borang dari mesej</button>
          {infoHurai && <p className="text-sm font-bold" role="status">{infoHurai}</p>}
        </div>
      </details>

      <form key={kunciBorang} action={tindakan} className="kad flex flex-col gap-4" noValidate>
        {leadId && <input type="hidden" name="lead_id" value={leadId} />}
        <fieldset className="flex flex-col gap-2">
          <legend className="label">Pakej</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {pakej.map((p) => (
              <label key={p.kod} className="flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-garis bg-latar p-3 has-[:checked]:border-koral has-[:checked]:bg-pic/40">
                <input type="radio" name="pakej_kod" value={p.kod} defaultChecked={nilai.pakej_kod === p.kod} className="accent-koral" />
                <span className="font-bold">{p.nama}</span>
                <span className="ml-auto font-tajuk font-semibold">{formatRinggit(p.harga_sen)}</span>
              </label>
            ))}
          </div>
          {r.pakej_kod && <p className="ralat">{r.pakej_kod}</p>}
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <Medan nama="nama_customer" label="Nama customer *" ralat={r.nama_customer}>
            <input className="input" id="f-nama_customer" name="nama_customer" defaultValue={nilai.nama_customer} maxLength={80} />
          </Medan>
          <Medan nama="telefon" label="No. telefon (WhatsApp) *" ralat={r.telefon}>
            <input className="input" id="f-telefon" name="telefon" type="tel" defaultValue={nilai.telefon} placeholder="012-345 6789" />
          </Medan>
          <Medan nama="jenis_majlis" label="Jenis majlis *" ralat={r.jenis_majlis}>
            <input className="input" id="f-jenis_majlis" name="jenis_majlis" list="senarai-jenis" defaultValue={nilai.jenis_majlis} maxLength={40} />
            <datalist id="senarai-jenis">{JENIS.map((j) => <option key={j} value={j} />)}</datalist>
          </Medan>
          <Medan nama="tajuk_majlis" label="Nama majlis / pasangan *" ralat={r.tajuk_majlis}>
            <input className="input" id="f-tajuk_majlis" name="tajuk_majlis" defaultValue={nilai.tajuk_majlis} maxLength={80} placeholder="Aisyah & Hakim" />
          </Medan>
          <Medan nama="tarikh_majlis" label="Tarikh majlis *" ralat={r.tarikh_majlis}>
            <input className="input" id="f-tarikh_majlis" name="tarikh_majlis" type="date" defaultValue={nilai.tarikh_majlis} />
          </Medan>
          <Medan nama="anggaran_tetamu" label="Anggaran tetamu">
            <input className="input" id="f-anggaran_tetamu" name="anggaran_tetamu" defaultValue={nilai.anggaran_tetamu} maxLength={40} />
          </Medan>
        </div>
        <Medan nama="lokasi" label="Lokasi majlis *" ralat={r.lokasi}>
          <input className="input" id="f-lokasi" name="lokasi" defaultValue={nilai.lokasi} maxLength={120} />
        </Medan>
        <Medan nama="catatan" label="Catatan" ralat={r.catatan}>
          <textarea className="input min-h-24" id="f-catatan" name="catatan" defaultValue={nilai.catatan} maxLength={500} />
        </Medan>

        {keadaan.mesej && <p className="ralat" role="alert">{keadaan.mesej}</p>}
        <button className="butang-utama" disabled={sibuk}>{sibuk ? "Menyimpan…" : "Simpan tempahan"}</button>
      </form>
    </div>
  );
}
