import { randomUUID } from "node:crypto";
import { cariPesananIkut, dapatkanPakej, kiraGambar } from "@/lib/data";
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

  for (const f of fail) {
    if (jenisDariMime(f.jenis_mime) === "video" && !pakej.boleh_video) {
      return jawapanRalat("Video tidak dibenarkan untuk majlis ini. Sila hantar gambar sahaja.", 400);
    }
    if (f.saiz > hadSaiz(f.jenis_mime)) {
      return jawapanRalat(`Fail terlalu besar (maks ${hadSaiz(f.jenis_mime) / 1024 / 1024}MB).`, 413);
    }
  }
  if (pakej.had_gambar !== null) {
    const sedia = await kiraGambar(sb, p.id);
    const baki = pakej.had_gambar - sedia;
    if (baki <= 0) return jawapanRalat("Maaf, had gambar untuk majlis ini sudah penuh.", 409);
    if (fail.length > baki) return jawapanRalat(`Hanya ${baki} gambar lagi boleh dihantar untuk majlis ini.`, 409);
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
