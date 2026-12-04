import type { SupabaseClient } from "@supabase/supabase-js";
import { cariPesananIkut } from "@/lib/data";
import { hadSaiz, jenisDariMime, skemaSahUpload } from "@/lib/skema/upload";
import { BUCKET_GAMBAR, ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { dalamHad, jawapanRalat } from "@/lib/util/had";

const MESEJ_RALAT_DB: Record<string, [string, number]> = {
  UPLOAD_DITUTUP: ["Upload untuk majlis ini telah ditutup.", 403],
  KUOTA_PENUH: ["Maaf, had gambar untuk majlis ini sudah penuh.", 409],
  VIDEO_TIDAK_DIBENARKAN: ["Video tidak dibenarkan untuk majlis ini.", 400],
  KUOTA_VIDEO_PENUH: ["Maaf, had video untuk majlis ini sudah penuh.", 409],
  LALUAN_TIDAK_SAH: ["Fail tidak sah.", 400],
};

/** Padam hanya fail yang BELUM didaftarkan — fail sedia ada tidak boleh dipadam melalui laluan ini. */
async function buangYangBelumDaftar(sb: SupabaseClient, laluan: string[]): Promise<void> {
  if (laluan.length === 0) return;
  const senarai = laluan.map((l) => `"${l}"`).join(",");
  const { data, error } = await sb.from("gambar").select("laluan, laluan_kecil").or(`laluan.in.(${senarai}),laluan_kecil.in.(${senarai})`);
  if (error) return; // gagal selamat: jangan padam apa-apa
  const berdaftar = new Set((data ?? []).flatMap((g) => [g.laluan as string, g.laluan_kecil as string | null]));
  const buang = laluan.filter((l) => !berdaftar.has(l));
  if (buang.length) await sb.storage.from(BUCKET_GAMBAR).remove(buang);
}

/** Langkah 2 upload tetamu: sahkan fail wujud & saiz betul, kemudian simpan rekod (kuota dikunci dalam DB). */
export async function POST(req: Request) {
  const badan: unknown = await req.json().catch(() => null);
  const hasil = skemaSahUpload.safeParse(badan);
  if (!hasil.success) return jawapanRalat(hasil.error.issues[0]?.message ?? "Permintaan tidak sah", 400);
  const { slug, nama_tetamu, caption, fail } = hasil.data;

  const sb = ciptaKlienPentadbir();
  if (!(await dalamHad(sb, req, `sah:${slug}`, 30, 600))) {
    return jawapanRalat("Terlalu banyak cubaan. Sila cuba lagi dalam beberapa minit.", 429);
  }
  const p = await cariPesananIkut(sb, "slug_upload", slug);
  if (!p || p.status !== "aktif") return jawapanRalat("Upload untuk majlis ini telah ditutup.", 403);
  const bucket = sb.storage.from(BUCKET_GAMBAR);
  const semuaLaluan = fail.flatMap((f) => [f.laluan, f.laluan_kecil]).filter((l): l is string => !!l);
  // Semua laluan MESTI dalam folder pesanan ini (elak sentuh fail majlis lain).
  if (!semuaLaluan.every((l) => l.startsWith(`${p.id}/`))) return jawapanRalat("Fail tidak sah.", 400);

  // Sahkan setiap fail utama benar-benar wujud & saiznya dalam had (signed URL tidak hadkan saiz).
  const disahkan = [];
  for (const f of fail) {
    const folder = f.laluan.slice(0, f.laluan.lastIndexOf("/"));
    const nama = f.laluan.slice(f.laluan.lastIndexOf("/") + 1);
    const { data } = await bucket.list(folder, { search: nama, limit: 1 });
    const obj = data?.find((o) => o.name === nama);
    const saiz = Number((obj?.metadata as { size?: number } | undefined)?.size ?? 0);
    if (!obj || saiz <= 0 || saiz > hadSaiz(f.jenis_mime)) {
      await buangYangBelumDaftar(sb, semuaLaluan);
      return jawapanRalat("Upload tidak lengkap atau fail terlalu besar. Sila cuba lagi.", 400);
    }
    disahkan.push({ laluan: f.laluan, laluan_kecil: f.laluan_kecil, jenis: jenisDariMime(f.jenis_mime), jenis_mime: f.jenis_mime, saiz_bait: saiz, caption: f.caption });
  }

  const { data, error } = await sb.rpc("simpan_gambar", {
    p_slug: slug,
    p_nama_tetamu: nama_tetamu,
    p_caption: caption,
    p_fail: disahkan,
  });
  if (error) {
    await buangYangBelumDaftar(sb, semuaLaluan);
    const kod = Object.keys(MESEJ_RALAT_DB).find((k) => error.message.includes(k));
    const [mesej, status] = kod ? MESEJ_RALAT_DB[kod]! : ["Gagal menyimpan. Sila cuba lagi.", 500];
    return jawapanRalat(mesej, status);
  }
  return Response.json({ disimpan: data as number });
}
