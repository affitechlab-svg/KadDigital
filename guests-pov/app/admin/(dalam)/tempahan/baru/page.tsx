import { BorangTempahan } from "@/komponen/admin/BorangTempahan";
import { dapatkanSemuaPakej } from "@/lib/data";
import type { Lead } from "@/lib/jenis";
import { skemaId } from "@/lib/skema/pesanan";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";
import type { HasilHurai } from "@/lib/util/whatsapp";

export const metadata = { title: "Tempahan baharu" };

export default async function TempahanBaru({ searchParams }: { searchParams: Promise<{ lead?: string }> }) {
  const sb = await ciptaKlienPelayan();
  const pakej = await dapatkanSemuaPakej(sb);
  // Dari /admin/leads: isi borang dengan maklumat lead
  const idLead = skemaId.safeParse((await searchParams).lead);
  let lead: Lead | null = null;
  if (idLead.success) lead = (await sb.from("lead").select("*").eq("id", idLead.data).maybeSingle()).data as Lead | null;
  const awal: HasilHurai | undefined = lead
    ? {
        pakej_kod: lead.pakej_kod,
        nama_customer: lead.nama_customer,
        telefon: lead.telefon,
        jenis_majlis: lead.jenis_majlis || undefined,
        tajuk_majlis: lead.tajuk_majlis || undefined,
        tarikh_majlis: lead.tarikh_majlis ?? undefined,
        lokasi: lead.lokasi || undefined,
        anggaran_tetamu: lead.anggaran_tetamu ?? undefined,
        catatan: lead.catatan ?? undefined,
      }
    : undefined;
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Tempahan baharu</h1>
        <p className="font-semibold text-dakwat-lembut">
          {lead
            ? `Diisi daripada lead ${lead.nama_customer}. Semak sebelum simpan.`
            : "Tampal mesej tempahan dari WhatsApp untuk isi borang secara automatik, atau isi sendiri."}
        </p>
      </div>
      <BorangTempahan pakej={pakej} awal={awal} leadId={lead?.id} />
    </div>
  );
}
