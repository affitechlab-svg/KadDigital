import type { SupabaseClient } from "@supabase/supabase-js";
import type { JenisMedia, Pakej, Pesanan, TetapanBayaran } from "@/lib/jenis";

export async function dapatkanSemuaPakej(sb: SupabaseClient): Promise<Pakej[]> {
  const { data, error } = await sb.from("pakej").select("*").order("susunan");
  if (error) throw new Error(`Gagal baca pakej: ${error.message}`);
  return data as Pakej[];
}

export async function dapatkanPakej(sb: SupabaseClient, kod: string): Promise<Pakej> {
  const { data, error } = await sb.from("pakej").select("*").eq("kod", kod).single();
  if (error) throw new Error(`Gagal baca pakej: ${error.message}`);
  return data as Pakej;
}

export async function dapatkanPesanan(sb: SupabaseClient, id: string): Promise<Pesanan | null> {
  const { data, error } = await sb.from("pesanan").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Gagal baca pesanan: ${error.message}`);
  return data as Pesanan | null;
}

export async function cariPesananIkut(
  sb: SupabaseClient,
  lajur: "slug_upload" | "token_galeri" | "token_bayar",
  nilai: string,
): Promise<Pesanan | null> {
  if (!/^[A-Za-z0-9]{6,40}$/.test(nilai)) return null;
  const { data, error } = await sb.from("pesanan").select("*").eq(lajur, nilai).maybeSingle();
  if (error) throw new Error(`Gagal baca pesanan: ${error.message}`);
  return data as Pesanan | null;
}

export async function kiraGambar(sb: SupabaseClient, pesananId: string, jenis?: JenisMedia): Promise<number> {
  let q = sb.from("gambar").select("id", { count: "exact", head: true }).eq("pesanan_id", pesananId);
  if (jenis) q = q.eq("jenis", jenis);
  const { count, error } = await q;
  if (error) throw new Error(`Gagal kira gambar: ${error.message}`);
  return count ?? 0;
}

export interface BakiMedia {
  imej: number | null; // null = tanpa had
  video: number | null; // null = tanpa had; 0 = tiada / penuh
  bolehVideo: boolean;
}

/** Baki kuota gambar & video untuk satu pesanan (dikira berasingan). */
export async function bakiMedia(sb: SupabaseClient, pakej: Pakej, pesananId: string): Promise<BakiMedia> {
  const bolehVideo = pakej.boleh_video && pakej.had_video !== 0;
  const imej = pakej.had_gambar === null ? null : Math.max(0, pakej.had_gambar - (await kiraGambar(sb, pesananId, "imej")));
  const video = !bolehVideo ? 0 : pakej.had_video === null ? null : Math.max(0, pakej.had_video - (await kiraGambar(sb, pesananId, "video")));
  return { imej, video, bolehVideo };
}

/** Tetapan bayaran (satu baris). Admin: klien sesi (RLS); halaman bayaran: klien pentadbir. */
export async function dapatkanTetapanBayaran(sb: SupabaseClient): Promise<TetapanBayaran | null> {
  const { data, error } = await sb.from("tetapan_bayaran").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Gagal baca tetapan bayaran: ${error.message}`);
  return data as TetapanBayaran | null;
}

/** Tetapan dianggap lengkap jika ada akaun bank ATAU QR DuitNow. */
export function tetapanLengkap(t: TetapanBayaran | null): boolean {
  return !!t && ((!!t.nama_bank && !!t.no_akaun && !!t.nama_pemegang) || !!t.qr_laluan);
}
