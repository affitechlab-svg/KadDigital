import { z } from "zod";
import { pesananMenungguBayaran } from "@/lib/bayar";
import { dapatkanTetapanBayaran } from "@/lib/data";
import { BUCKET_BAYARAN } from "@/lib/skema/bayar";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { dalamHad, jawapanRalat } from "@/lib/util/had";

const skema = z.object({ token: z.string().regex(/^[A-Za-z0-9]{24}$/) });

/** Papar QR DuitNow: signed URL pendek (tamat bersama pemasa). Dijana semula setiap kali diminta. */
export async function POST(req: Request) {
  const hasil = skema.safeParse(await req.json().catch(() => null));
  if (!hasil.success) return jawapanRalat("Pautan tidak sah", 400);
  const sb = ciptaKlienPentadbir();
  if (!(await dalamHad(sb, req, "bayar-qr", 30, 600))) return jawapanRalat("Terlalu banyak cubaan. Cuba lagi sebentar.", 429);
  const p = await pesananMenungguBayaran(sb, hasil.data.token);
  if (!p) return jawapanRalat("Tempahan ini tidak lagi menunggu bayaran.", 404);
  const t = await dapatkanTetapanBayaran(sb);
  if (!t?.qr_laluan) return jawapanRalat("QR DuitNow belum disediakan. Sila guna Online Banking.", 404);
  const saat = t.minit_qr * 60;
  const { data, error } = await sb.storage.from(BUCKET_BAYARAN).createSignedUrl(t.qr_laluan, saat + 60);
  if (error || !data) return jawapanRalat("Gagal memaparkan QR. Sila cuba lagi.", 500);
  return Response.json({ url: data.signedUrl, saat });
}
