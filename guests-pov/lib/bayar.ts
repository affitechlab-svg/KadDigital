import type { SupabaseClient } from "@supabase/supabase-js";
import { cariPesananIkut } from "@/lib/data";
import type { Pesanan } from "@/lib/jenis";

/** Pesanan untuk halaman bayaran: mesti wujud & masih menunggu bayaran (status "baru"). */
export async function pesananMenungguBayaran(sb: SupabaseClient, token: string): Promise<Pesanan | null> {
  const p = await cariPesananIkut(sb, "token_bayar", token);
  return p && p.status === "baru" ? p : null;
}
