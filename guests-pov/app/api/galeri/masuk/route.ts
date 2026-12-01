import { cariPesananIkut } from "@/lib/data";
import { berikanAksesGaleri } from "@/lib/galeri";
import { skemaMasukGaleri } from "@/lib/skema/galeri";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { dalamHad, jawapanRalat } from "@/lib/util/had";
import { sahkanPin } from "@/lib/util/keselamatan";

export async function POST(req: Request) {
  const hasil = skemaMasukGaleri.safeParse(await req.json().catch(() => null));
  if (!hasil.success) return jawapanRalat(hasil.error.issues[0]?.message ?? "Permintaan tidak sah", 400);
  const { token, pin } = hasil.data;

  const sb = ciptaKlienPentadbir();
  // 5 cubaan / 15 minit bagi setiap IP + galeri — halang teka PIN.
  if (!(await dalamHad(sb, req, `pin:${token}`, 5, 900))) {
    return jawapanRalat("Terlalu banyak cubaan. Sila tunggu 15 minit.", 429);
  }
  const p = await cariPesananIkut(sb, "token_galeri", token);
  if (!p || p.status !== "aktif" || !sahkanPin(pin, p.pin_hash)) {
    return jawapanRalat("PIN salah.", 401);
  }
  await berikanAksesGaleri(token);
  return Response.json({ ok: true });
}
