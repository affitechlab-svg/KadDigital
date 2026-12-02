import { cariPesananIkut } from "@/lib/data";
import { aksesDariPermintaan } from "@/lib/galeri";
import { skemaPadamGambar } from "@/lib/skema/galeri";
import { BUCKET_GAMBAR, ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { jawapanRalat } from "@/lib/util/had";

/** Padam satu gambar (fail asal + thumbnail + rekod). Tuan rumah, atau admin yang dibenarkan. */
export async function POST(req: Request) {
  const hasil = skemaPadamGambar.safeParse(await req.json().catch(() => null));
  if (!hasil.success) return jawapanRalat("Permintaan tidak sah", 400);
  const { token, id } = hasil.data;

  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "token_galeri", token);
  if (!p || p.status !== "aktif") return jawapanRalat("Galeri tidak aktif.", 403);
  if (!aksesDariPermintaan(req, token, p.benarkan_sokongan)) return jawapanRalat("Sila masukkan PIN semula.", 401);

  const { data: g } = await sb.from("gambar").select("laluan, laluan_kecil").eq("id", id).eq("pesanan_id", p.id).maybeSingle();
  if (!g) return jawapanRalat("Gambar tidak dijumpai.", 404);
  const fail = [g.laluan as string, g.laluan_kecil as string | null].filter((l): l is string => !!l);
  const { error: eStoran } = await sb.storage.from(BUCKET_GAMBAR).remove(fail);
  if (eStoran) return jawapanRalat("Gagal memadam fail. Cuba lagi.", 500);
  const { error } = await sb.from("gambar").delete().eq("id", id).eq("pesanan_id", p.id);
  if (error) return jawapanRalat("Gagal memadam rekod.", 500);
  return Response.json({ ok: true });
}
