import { cariPesananIkut, dapatkanPakej } from "@/lib/data";
import { aksesDariPermintaan } from "@/lib/galeri";
import { skemaKemasGambar } from "@/lib/skema/galeri";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { jawapanRalat } from "@/lib/util/had";

/** Tuan rumah sembunyi gambar / pilih gambar untuk slaid. */
export async function POST(req: Request) {
  const hasil = skemaKemasGambar.safeParse(await req.json().catch(() => null));
  if (!hasil.success) return jawapanRalat("Permintaan tidak sah", 400);
  const { token, id, medan, nilai } = hasil.data;
  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "token_galeri", token);
  if (!p || p.status !== "aktif") return jawapanRalat("Galeri tidak aktif.", 403);
  if (!aksesDariPermintaan(req, token, p.benarkan_sokongan)) return jawapanRalat("Sila masukkan PIN semula.", 401);

  if (medan === "dipilih_slaid" && nilai) {
    const pakej = await dapatkanPakej(sb, p.pakej_kod);
    if (pakej.slaid_maks === 0) return jawapanRalat("Slaid hanya untuk pakej Premium.", 403);
    const { count } = await sb.from("gambar").select("id", { count: "exact", head: true }).eq("pesanan_id", p.id).eq("dipilih_slaid", true);
    if ((count ?? 0) >= pakej.slaid_maks) return jawapanRalat(`Maksimum ${pakej.slaid_maks} gambar untuk slaid.`, 409);
  }

  const { data, error } = await sb
    .from("gambar")
    .update({ [medan]: nilai })
    .eq("id", id)
    .eq("pesanan_id", p.id)
    .select("id")
    .maybeSingle();
  if (error || !data) return jawapanRalat("Gambar tidak dijumpai.", 404);
  return Response.json({ ok: true });
}
