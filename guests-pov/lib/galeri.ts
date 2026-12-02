import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Gambar } from "@/lib/jenis";
import { BUCKET_GAMBAR } from "@/lib/supabase/pentadbir";
import { namaKukiGaleri, sahkanKukiGaleri, tandatanganKukiGaleri, type JenisAkses } from "@/lib/util/keselamatan";
import { rahsiaApp } from "@/lib/util/persekitaran";

export type { JenisAkses };
export const TEMPOH_KUKI_MS = 7 * 24 * 60 * 60 * 1000; // customer (selepas PIN)
export const TEMPOH_KUKI_ADMIN_MS = 60 * 60 * 1000; // admin (mod bantuan)
export const SAIZ_HALAMAN = 120;

/**
 * Jenis akses semasa. Akses admin hanya sah selagi customer membenarkan bantuan
 * (`benarkan_sokongan`) — tarik balik kebenaran berkuat kuasa serta-merta.
 */
function tapis(jenis: JenisAkses | null, benarkanSokongan: boolean): JenisAkses | null {
  if (jenis === "admin" && !benarkanSokongan) return null;
  return jenis;
}

export async function aksesGaleri(token: string, benarkanSokongan: boolean): Promise<JenisAkses | null> {
  const kuki = (await cookies()).get(namaKukiGaleri(token))?.value;
  return tapis(sahkanKukiGaleri(rahsiaApp(), kuki, token), benarkanSokongan);
}

/** Akses melalui permintaan API (kuki dibaca dari pengepala). */
export function aksesDariPermintaan(req: Request, token: string, benarkanSokongan: boolean): JenisAkses | null {
  const nama = namaKukiGaleri(token);
  const kuki = req.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${nama}=`))
    ?.slice(nama.length + 1);
  return tapis(sahkanKukiGaleri(rahsiaApp(), kuki ? decodeURIComponent(kuki) : undefined, token), benarkanSokongan);
}

export async function berikanAksesGaleri(token: string, jenis: JenisAkses = "customer"): Promise<void> {
  const tempoh = jenis === "admin" ? TEMPOH_KUKI_ADMIN_MS : TEMPOH_KUKI_MS;
  const tamat = Date.now() + tempoh;
  (await cookies()).set(namaKukiGaleri(token), tandatanganKukiGaleri(rahsiaApp(), token, tamat, jenis), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: tempoh / 1000,
  });
}

export async function buangAksesGaleri(token: string): Promise<void> {
  (await cookies()).delete(namaKukiGaleri(token));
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
