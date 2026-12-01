import type { SupabaseClient } from "@supabase/supabase-js";
import type { Pakej, Pesanan } from "@/lib/jenis";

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
  lajur: "slug_upload" | "token_galeri",
  nilai: string,
): Promise<Pesanan | null> {
  if (!/^[A-Za-z0-9]{6,40}$/.test(nilai)) return null;
  const { data, error } = await sb.from("pesanan").select("*").eq(lajur, nilai).maybeSingle();
  if (error) throw new Error(`Gagal baca pesanan: ${error.message}`);
  return data as Pesanan | null;
}

export async function kiraGambar(sb: SupabaseClient, pesananId: string): Promise<number> {
  const { count, error } = await sb.from("gambar").select("id", { count: "exact", head: true }).eq("pesanan_id", pesananId);
  if (error) throw new Error(`Gagal kira gambar: ${error.message}`);
  return count ?? 0;
}
