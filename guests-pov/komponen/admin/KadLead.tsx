import Link from "next/link";
import { kemasLead, padamLead } from "@/app/admin/tindakan-lead";
import { ButangSahkan } from "@/komponen/admin/ButangSahkan";
import type { Lead } from "@/lib/jenis";
import { LABEL_STATUS_LEAD } from "@/lib/lead";
import { STATUS_LEAD } from "@/lib/skema/lead";
import { formatTarikh, hariLagi } from "@/lib/util/tarikh";
import { binaMesejSusulan, pautanWhatsApp } from "@/lib/util/whatsapp";

const NAMA_PAKEJ: Record<Lead["pakej_kod"], string> = { mini: "Mini", asas: "Asas", popular: "Popular", premium: "Premium" };

function LencanaHari({ tarikh }: { tarikh: string }) {
  const n = hariLagi(tarikh);
  if (n < 0) return <span className="rounded-full bg-garis px-2 py-0.5 text-xs font-extrabold">Dah lepas</span>;
  const segera = n <= 3;
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${segera ? "bg-koral text-white" : "bg-pic"}`}>
      {n === 0 ? "Hari ini!" : `H-${n}`}
    </span>
  );
}

/** Satu lead: maklumat, follow up WhatsApp, status & nota, cipta tempahan, padam. */
export function KadLead({ l }: { l: Lead }) {
  const mesej = binaMesejSusulan({
    namaCustomer: l.nama_customer,
    tajukMajlis: l.tajuk_majlis,
    tarikhMajlis: l.tarikh_majlis ? formatTarikh(l.tarikh_majlis) : null,
    namaPakej: NAMA_PAKEJ[l.pakej_kod],
  });
  return (
    <li className="kad flex flex-col gap-3" data-ujian="lead">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-tajuk text-lg font-semibold">{l.nama_customer} · <span className="text-dakwat-lembut">{l.telefon}</span></p>
          <p className="text-sm font-semibold text-dakwat-lembut">
            {NAMA_PAKEJ[l.pakej_kod]} · {l.jenis_majlis || "Majlis"}
            {l.tajuk_majlis && ` · ${l.tajuk_majlis}`}
            {l.lokasi && ` · ${l.lokasi}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {l.tarikh_majlis && <span className="text-sm font-bold">{formatTarikh(l.tarikh_majlis)}</span>}
          {l.tarikh_majlis && <LencanaHari tarikh={l.tarikh_majlis} />}
          <span className="rounded-full border-2 border-dakwat px-2 py-0.5 text-xs font-extrabold" title="Sumber">📍 {l.sumber}</span>
        </div>
      </div>
      {l.catatan && <p className="text-sm">“{l.catatan}”</p>}
      <p className="text-xs font-semibold text-dakwat-lembut">Masuk: {formatTarikh(l.dicipta_pada)}{l.kempen && ` · kempen ${l.kempen}`}</p>

      <div className="flex flex-wrap gap-2">
        <a className="butang-utama px-4 py-2 text-sm" href={pautanWhatsApp(l.telefon, mesej)} target="_blank" rel="noopener noreferrer">
          💬 Follow up WhatsApp
        </a>
        {l.status !== "jadi_tempahan" && (
          <Link className="butang-kedua px-4 py-2 text-sm" href={`/admin/tempahan/baru?lead=${l.id}`}>+ Cipta tempahan</Link>
        )}
      </div>

      <form action={kemasLead} className="flex flex-wrap items-end gap-2">
        <input type="hidden" name="id" value={l.id} />
        <div className="flex flex-col">
          <label className="label" htmlFor={`s-${l.id}`}>Status</label>
          <select id={`s-${l.id}`} name="status" defaultValue={l.status} className="input">
            {STATUS_LEAD.map((s) => <option key={s} value={s}>{LABEL_STATUS_LEAD[s]}</option>)}
          </select>
        </div>
        <div className="flex min-w-48 flex-1 flex-col">
          <label className="label" htmlFor={`n-${l.id}`}>Nota</label>
          <input id={`n-${l.id}`} name="nota_admin" defaultValue={l.nota_admin} maxLength={500} className="input" placeholder="cth: call balik Jumaat" />
        </div>
        <button className="butang-kedua px-4 py-2 text-sm">Simpan</button>
      </form>
      <form action={padamLead} className="self-end">
        <input type="hidden" name="id" value={l.id} />
        <ButangSahkan mesej={`Padam lead ${l.nama_customer}? Tindakan ini tidak boleh dibatalkan.`} className="text-xs font-bold text-dakwat-lembut underline">
          Padam lead
        </ButangSahkan>
      </form>
    </li>
  );
}
