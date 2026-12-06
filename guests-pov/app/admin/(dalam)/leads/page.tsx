import Link from "next/link";
import { JadualSumber } from "@/komponen/admin/JadualSumber";
import { KadLead } from "@/komponen/admin/KadLead";
import { PautanSumber } from "@/komponen/admin/PautanSumber";
import type { LawatanHarian, Lead } from "@/lib/jenis";
import { LABEL_STATUS_LEAD, ringkasSumber } from "@/lib/lead";
import { STATUS_LEAD } from "@/lib/skema/lead";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";
import { urlLanding } from "@/lib/util/persekitaran";
import { hariIniMy } from "@/lib/util/tarikh";

export const metadata = { title: "Leads" };

const TAPIS = [{ nilai: "semua", label: "Semua" }, ...STATUS_LEAD.map((s) => ({ nilai: s, label: LABEL_STATUS_LEAD[s] }))];

export default async function HalamanLeads({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "semua" } = await searchParams;
  const sb = await ciptaKlienPelayan();
  const dari30 = hariIniMy(-29);
  const dari7 = hariIniMy(-6);

  let kueri = sb.from("lead").select("*").order("dicipta_pada", { ascending: false }).limit(200);
  if ((STATUS_LEAD as readonly string[]).includes(status)) kueri = kueri.eq("status", status);
  const [{ data, error }, { data: lawatan }, { data: lead30 }] = await Promise.all([
    kueri,
    sb.from("lawatan_harian").select("*").gte("tarikh", dari30),
    sb.from("lead").select("sumber,status").gte("dicipta_pada", `${dari30}T00:00:00+08:00`),
  ]);
  const senarai = (data ?? []) as Lead[];
  const ringkasan = ringkasSumber((lawatan ?? []) as LawatanHarian[], (lead30 ?? []) as Pick<Lead, "sumber" | "status">[], dari7);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Leads</h1>
        <p className="font-semibold text-dakwat-lembut">
          Orang yang isi borang tempahan di landing page (walaupun tak hantar WhatsApp), dan akaun mana yang bawa mereka.
          Pelawat yang hanya melihat tidak boleh dikenal pasti; mereka dikira sebagai lawatan sahaja.
        </p>
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="t-sumber">
        <h2 id="t-sumber" className="text-xl font-bold">📊 Ikut akaun / sumber</h2>
        <JadualSumber baris={ringkasan} />
        <PautanSumber urlLanding={urlLanding()} />
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="t-senarai">
        <h2 id="t-senarai" className="text-xl font-bold">📇 Senarai leads ({senarai.length})</h2>
        <nav className="flex flex-wrap gap-2" aria-label="Tapis status lead">
          {TAPIS.map((t) => (
            <Link
              key={t.nilai}
              href={{ pathname: "/admin/leads", query: { status: t.nilai } }}
              className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${status === t.nilai ? "border-dakwat bg-dakwat text-white" : "border-garis bg-permukaan"}`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        {error && <p className="ralat" role="alert">Gagal memuatkan: {error.message}</p>}
        {!senarai.length && !error && <p className="kad font-semibold text-dakwat-lembut">Tiada lead dalam senarai ini.</p>}
        <ul className="flex flex-col gap-3">
          {senarai.map((l) => <KadLead key={l.id} l={l} />)}
        </ul>
      </section>
    </div>
  );
}
