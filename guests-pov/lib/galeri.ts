import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Gambar } from "@/lib/jenis";
import { BUCKET_GAMBAR } from "@/lib/supabase/pentadbir";
import { namaKukiGaleri, sahkanKukiGaleri, tandatanganKukiGaleri } from "@/lib/util/keselamatan";
import { rahsiaApp } from "@/lib/util/persekitaran";

export const TEMPOH_KUKI_MS = 7 * 24 * 60 * 60 * 1000;
export const SAIZ_HALAMAN = 120;

export async function adaAksesGaleri(token: string): Promise<boolean> {
  const kuki = (await cookies()).get(namaKukiGaleri(token))?.value;
  return sahkanKukiGaleri(rahsiaApp(), kuki, token);
}

export async function berikanAksesGaleri(token: string): Promise<void> {
  const tamat = Date.now() + TEMPOH_KUKI_MS;
  (await cookies()).set(namaKukiGaleri(token), tandatanganKukiGaleri(rahsiaApp(), token, tamat), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TEMPOH_KUKI_MS / 1000,
  });
}

/** Akses melalui permintaan API (kuki dibaca dari pengepala). */
export function adaAksesDariPermintaan(req: Request, token: string): boolean {
  const nama = namaKukiGaleri(token);
  const kuki = req.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${nama}=`))
    ?.slice(nama.length + 1);
  return sahkanKukiGaleri(rahsiaApp(), kuki ? decodeURIComponent(kuki) : undefined, token);
}

export interface GambarDipapar extends Gambar {
  url: string;
  urlKecil: string;
}

/** Tambah signed URL (1 jam) kepada senarai gambar. */
export async function denganUrl(sb: SupabaseClient, gambar: Gambar[]): Promise<GambarDipapar[]> {
  if (gambar.length === 0) return [];
  const laluan = [...new Set(gambar.flatMap((g) => [g.laluan, g.laluan_kecil]).filter((l): l is string => !!l))];
  const { data } = await sb.storage.from(BUCKET_GAMBAR).createSignedUrls(laluan, 3600);
  const peta = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
  return gambar.map((g) => {
    const url = peta.get(g.laluan) ?? "";
    return { ...g, url, urlKecil: (g.laluan_kecil && peta.get(g.laluan_kecil)) || url };
  });
}
