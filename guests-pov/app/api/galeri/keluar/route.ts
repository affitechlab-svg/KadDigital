import { buangAksesGaleri } from "@/lib/galeri";
import { skemaToken } from "@/lib/skema/galeri";
import { jawapanRalat } from "@/lib/util/had";

/** Kunci galeri: buang kuki akses dalam pelayar ini (PIN diminta semula). */
export async function POST(req: Request) {
  const hasil = skemaToken.safeParse(await req.json().catch(() => null));
  if (!hasil.success) return jawapanRalat("Permintaan tidak sah", 400);
  await buangAksesGaleri(hasil.data.token);
  return Response.json({ ok: true });
}
