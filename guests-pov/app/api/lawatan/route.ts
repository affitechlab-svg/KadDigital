import { skemaLawatan } from "@/lib/skema/lead";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { dalamHad, jawapanRalat } from "@/lib/util/had";
import { bacaDariLanding, kepalaCors } from "@/lib/util/landing";

/** Kira satu lawatan landing page bagi sumber (sekali setiap sesi pelayar). Tiada data peribadi disimpan. */
export async function POST(req: Request) {
  const masuk = await bacaDariLanding(req);
  if (masuk instanceof Response) return masuk;
  const hasil = skemaLawatan.safeParse(masuk.badan);
  if (!hasil.success) return jawapanRalat("Permintaan tidak sah", 400);
  const sb = ciptaKlienPentadbir();
  if (!(await dalamHad(sb, req, "lawatan", 30, 3600))) return jawapanRalat("Terlalu banyak permintaan", 429);
  const { error } = await sb.rpc("tambah_lawatan", { p_sumber: hasil.data.sumber });
  if (error) return jawapanRalat("Gagal merekod", 500);
  return Response.json({ ok: true }, { headers: kepalaCors(masuk.asal) });
}
