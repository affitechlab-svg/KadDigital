import { cariPesananIkut } from "@/lib/data";
import { aksesDariPermintaan } from "@/lib/galeri";
import { skemaSokongan } from "@/lib/skema/galeri";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { jawapanRalat } from "@/lib/util/had";

/** Customer (selepas PIN) benarkan / tarik balik kebenaran pasukan Guest's POV melihat galeri untuk bantuan. */
export async function POST(req: Request) {
  const hasil = skemaSokongan.safeParse(await req.json().catch(() => null));
  if (!hasil.success) return jawapanRalat("Permintaan tidak sah", 400);
  const { token, benarkan } = hasil.data;

  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "token_galeri", token);
  if (!p || p.status !== "aktif") return jawapanRalat("Galeri tidak aktif.", 403);
  // HANYA customer — admin tidak boleh memberi kebenaran kepada dirinya sendiri.
  if (aksesDariPermintaan(req, token, p.benarkan_sokongan) !== "customer") {
    return jawapanRalat("Hanya tuan rumah boleh ubah tetapan ini.", 403);
  }
  const { error } = await sb.from("pesanan").update({ benarkan_sokongan: benarkan }).eq("id", p.id);
  if (error) return jawapanRalat("Gagal simpan.", 500);
  return Response.json({ ok: true });
}
