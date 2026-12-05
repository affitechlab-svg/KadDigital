import { randomUUID } from "node:crypto";
import { pesananMenungguBayaran } from "@/lib/bayar";
import { BUCKET_BAYARAN, SAMBUNGAN_BAYAR, skemaMulaResit } from "@/lib/skema/bayar";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { dalamHad, jawapanRalat } from "@/lib/util/had";

/** Langkah 1 upload resit: sahkan token & pesanan masih "baru", kemudian beri signed upload URL. */
export async function POST(req: Request) {
  const hasil = skemaMulaResit.safeParse(await req.json().catch(() => null));
  if (!hasil.success) return jawapanRalat(hasil.error.issues[0]?.message ?? "Permintaan tidak sah", 400);
  const { token, jenis_mime } = hasil.data;
  const sb = ciptaKlienPentadbir();
  if (!(await dalamHad(sb, req, "bayar-resit", 10, 3600))) return jawapanRalat("Terlalu banyak cubaan. Cuba lagi dalam sejam.", 429);
  const p = await pesananMenungguBayaran(sb, token);
  if (!p) return jawapanRalat("Tempahan ini tidak lagi menunggu bayaran.", 404);
  const laluan = `resit/${p.id}/${randomUUID()}.${SAMBUNGAN_BAYAR[jenis_mime]}`;
  const { data, error } = await sb.storage.from(BUCKET_BAYARAN).createSignedUploadUrl(laluan);
  if (error || !data) return jawapanRalat("Gagal menyediakan upload. Sila cuba lagi.", 500);
  return Response.json({ laluan, token: data.token });
}
