import { randomUUID } from "node:crypto";
import { bakiMedia, cariPesananIkut, dapatkanPakej } from "@/lib/data";
import { hadSaiz, jenisDariMime, SAMBUNGAN, skemaMulaUpload } from "@/lib/skema/upload";
import { BUCKET_GAMBAR, ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { dalamHad, jawapanRalat } from "@/lib/util/had";

/** Langkah 1 upload tetamu: semak kebenaran & kuota, kemudian beri signed upload URL. */
export async function POST(req: Request) {
  const badan: unknown = await req.json().catch(() => null);
  const hasil = skemaMulaUpload.safeParse(badan);
  if (!hasil.success) return jawapanRalat(hasil.error.issues[0]?.message ?? "Permintaan tidak sah", 400);
  const { slug, fail } = hasil.data;

  const sb = ciptaKlienPentadbir();
  if (!(await dalamHad(sb, req, `upload:${slug}`, 30, 600))) {
    return jawapanRalat("Terlalu banyak cubaan. Sila cuba lagi dalam beberapa minit.", 429);
  }

  const p = await cariPesananIkut(sb, "slug_upload", slug);
  if (!p || p.status !== "aktif" || !p.upload_tutup_pada || Date.now() > Date.parse(p.upload_tutup_pada)) {
    return jawapanRalat("Upload untuk majlis ini telah ditutup.", 403);
  }
  const pakej = await dapatkanPakej(sb, p.pakej_kod);

  const baki = await bakiMedia(sb, pakej, p.id);
  const bilVideo = fail.filter((f) => jenisDariMime(f.jenis_mime) === "video").length;
  const bilImej = fail.length - bilVideo;
  if (bilVideo > 0 && !baki.bolehVideo) {
    return jawapanRalat("Video tidak dibenarkan untuk majlis ini. Sila hantar gambar sahaja.", 400);
  }
  for (const f of fail) {
    if (f.saiz > hadSaiz(f.jenis_mime)) {
      return jawapanRalat(`Fail terlalu besar (maks ${hadSaiz(f.jenis_mime) / 1024 / 1024}MB).`, 413);
    }
  }
  if (baki.imej !== null && bilImej > 0) {
    if (baki.imej <= 0) return jawapanRalat("Maaf, had gambar untuk majlis ini sudah penuh.", 409);
    if (bilImej > baki.imej) return jawapanRalat(`Hanya ${baki.imej} gambar lagi boleh dihantar untuk majlis ini.`, 409);
  }
  if (baki.video !== null && bilVideo > 0) {
    if (baki.video <= 0) return jawapanRalat("Maaf, had video untuk majlis ini sudah penuh.", 409);
    if (bilVideo > baki.video) return jawapanRalat(`Hanya ${baki.video} video lagi boleh dihantar untuk majlis ini.`, 409);
  }

  const bucket = sb.storage.from(BUCKET_GAMBAR);
  const keluaran = [];
  for (const f of fail) {
    const id = randomUUID();
    const laluan = `${p.id}/${id}.${SAMBUNGAN[f.jenis_mime]}`;
    const utama = await bucket.createSignedUploadUrl(laluan);
    if (utama.error) return jawapanRalat("Gagal menyediakan upload. Sila cuba lagi.", 500);
    let kecil: { laluan: string; token: string } | null = null;
    if (f.ada_kecil) {
      const laluanKecil = `${p.id}/kecil/${id}.jpg`;
      const k = await bucket.createSignedUploadUrl(laluanKecil);
      if (!k.error) kecil = { laluan: laluanKecil, token: k.data.token };
    }
    keluaran.push({ laluan, token: utama.data.token, kecil });
  }
  return Response.json({ fail: keluaran });
}
