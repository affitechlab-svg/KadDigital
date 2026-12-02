import { cariPesananIkut } from "@/lib/data";
import { aksesDariPermintaan } from "@/lib/galeri";
import type { Gambar } from "@/lib/jenis";
import { token as skemaToken } from "@/lib/skema/galeri";
import { BUCKET_GAMBAR, ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { jawapanRalat } from "@/lib/util/had";
import { binaCsvCaption, namaFailSelamat, pecahIkutSaiz, strimZip, type EntriZip } from "@/lib/util/zip";

export const runtime = "nodejs";
export const maxDuration = 300;

/** Muat turun ZIP (gambar + caption.csv). Arkib besar dipecah: ?bahagian=1,2,… */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = skemaToken.safeParse(url.searchParams.get("token"));
  if (!token.success) return jawapanRalat("Pautan tidak sah", 400);
  const sb = ciptaKlienPentadbir();
  const p = await cariPesananIkut(sb, "token_galeri", token.data);
  if (!p || p.status !== "aktif") return jawapanRalat("Galeri tidak aktif.", 403);
  if (!aksesDariPermintaan(req, token.data, p.benarkan_sokongan)) return jawapanRalat("Sila masukkan PIN semula.", 401);

  const { data, error } = await sb
    .from("gambar")
    .select("*")
    .eq("pesanan_id", p.id)
    .eq("disembunyi", false)
    .order("dicipta_pada");
  if (error) return jawapanRalat("Gagal membaca galeri.", 500);
  const semua = (data ?? []) as Gambar[];
  if (semua.length === 0) return jawapanRalat("Belum ada gambar.", 404);

  const bahagian = pecahIkutSaiz(semua);
  const n = Math.max(1, Math.min(bahagian.length, Number(url.searchParams.get("bahagian") ?? 1) || 1));
  const pilihan = bahagian[n - 1]!;
  const mula = bahagian.slice(0, n - 1).reduce((j, b) => j + b.length, 0);

  const bucket = sb.storage.from(BUCKET_GAMBAR);
  const baris: Parameters<typeof binaCsvCaption>[0] = [];
  const entri: EntriZip[] = pilihan.map((g, i) => {
    const sambungan = g.laluan.split(".").pop() ?? "jpg";
    const nama = `${String(mula + i + 1).padStart(4, "0")}-${namaFailSelamat(g.nama_tetamu)}.${sambungan}`;
    baris.push({ fail: nama, nama: g.nama_tetamu, caption: g.caption ?? "", masa: new Date(g.dicipta_pada).toISOString() });
    return {
      nama,
      tarikh: new Date(g.dicipta_pada),
      data: async () => {
        const { data: blob, error: e } = await bucket.download(g.laluan);
        if (e || !blob) return new TextEncoder().encode(`Fail tidak dapat dimuat turun: ${g.laluan}`);
        return new Uint8Array(await blob.arrayBuffer());
      },
    };
  });
  entri.push({ nama: "caption-ucapan.csv", data: async () => binaCsvCaption(baris) });

  const namaZip = `${namaFailSelamat(p.tajuk_majlis)}-guests-pov${bahagian.length > 1 ? `-bahagian-${n}-dari-${bahagian.length}` : ""}.zip`;
  return new Response(strimZip(entri), {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="${namaZip}"`,
      "cache-control": "no-store",
    },
  });
}
