import type { SupabaseClient } from "@supabase/supabase-js";
import { hashIp } from "@/lib/util/keselamatan";
import { rahsiaApp } from "@/lib/util/persekitaran";

export function ipPeminta(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "tiada";
}

/** Pulang true jika masih dalam had. Gagal tertutup (fail-closed) jika DB ralat. */
export async function dalamHad(sb: SupabaseClient, req: Request, ruang: string, had: number, saat: number): Promise<boolean> {
  const kunci = `${ruang}:${hashIp(rahsiaApp(), ipPeminta(req))}`;
  const { data, error } = await sb.rpc("semak_had_kadar", { p_kunci: kunci, p_had: had, p_saat: saat });
  return !error && data === true;
}

export function jawapanRalat(mesej: string, status: number): Response {
  return Response.json({ ralat: mesej }, { status });
}
