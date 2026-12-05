import { pesananMenungguBayaran } from "@/lib/bayar";
import { BUCKET_BAYARAN, MAKS_BAIT_RESIT, skemaSahResit } from "@/lib/skema/bayar";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { dalamHad, jawapanRalat } from "@/lib/util/had";

/** Langkah 2 upload resit: sahkan fail wujud & saiz dalam had, kemudian rekod pada pesanan. Status TIDAK berubah. */
export async function POST(req: Request) {
  const hasil = skemaSahResit.safeParse(await req.json().catch(() => null));
  if (!hasil.success) return jawapanRalat(hasil.error.issues[0]?.message ?? "Permintaan tidak sah", 400);
  const { token, kaedah, laluan } = hasil.data;
  const sb = ciptaKlienPentadbir();
  if (!(await dalamHad(sb, req, "bayar-sah", 10, 3600))) return jawapanRalat("Terlalu banyak cubaan. Cuba lagi dalam sejam.", 429);
  const p = await pesananMenungguBayaran(sb, token);
  if (!p) return jawapanRalat("Tempahan ini tidak lagi menunggu bayaran.", 404);
  if (!laluan.startsWith(`resit/${p.id}/`)) return jawapanRalat("Fail tidak sah.", 400);

  const bucket = sb.storage.from(BUCKET_BAYARAN);
  const folder = laluan.slice(0, laluan.lastIndexOf("/"));
  const nama = laluan.slice(laluan.lastIndexOf("/") + 1);
  const { data } = await bucket.list(folder, { search: nama, limit: 1 });
  const obj = data?.find((o) => o.name === nama);
  const saiz = Number((obj?.metadata as { size?: number } | undefined)?.size ?? 0);
  if (!obj || saiz <= 0 || saiz > MAKS_BAIT_RESIT) {
    if (obj) await bucket.remove([laluan]);
    return jawapanRalat("Upload tidak lengkap atau fail terlalu besar (maks 5MB). Sila cuba lagi.", 400);
  }

  const { error } = await sb
    .from("pesanan")
    .update({ resit_laluan: laluan, kaedah_dipilih: kaedah, resit_dihantar_pada: new Date().toISOString() })
    .eq("id", p.id)
    .eq("status", "baru");
  if (error) return jawapanRalat("Gagal menyimpan resit. Sila cuba lagi.", 500);
  // Resit lama (jika customer hantar semula) dibuang supaya storan kemas.
  if (p.resit_laluan && p.resit_laluan !== laluan) await bucket.remove([p.resit_laluan]);
  return Response.json({ ok: true });
}
