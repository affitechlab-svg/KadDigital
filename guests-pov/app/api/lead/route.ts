import { skemaLeadMasuk } from "@/lib/skema/lead";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { dalamHad, jawapanRalat } from "@/lib/util/had";
import { bacaDariLanding, kepalaCors } from "@/lib/util/landing";

/** Simpan lead dari borang tempahan landing page (sebelum pelawat dibawa ke WhatsApp). */
export async function POST(req: Request) {
  const masuk = await bacaDariLanding(req);
  if (masuk instanceof Response) return masuk;
  const hasil = skemaLeadMasuk.safeParse(masuk.badan);
  if (!hasil.success) return jawapanRalat(hasil.error.issues[0]?.message ?? "Permintaan tidak sah", 400);
  const sb = ciptaKlienPentadbir();
  if (!(await dalamHad(sb, req, "lead", 5, 3600))) return jawapanRalat("Terlalu banyak cubaan. Cuba lagi dalam sejam.", 429);
  const lead = { ...hasil.data };
  delete lead.laman; // perangkap bot, tidak disimpan
  const { error } = await sb.from("lead").insert(lead);
  if (error) return jawapanRalat("Gagal menyimpan", 500);
  return Response.json({ ok: true }, { headers: kepalaCors(masuk.asal) });
}
