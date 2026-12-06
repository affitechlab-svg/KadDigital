import { asalDibenarkan } from "@/lib/skema/lead";
import { jawapanRalat } from "@/lib/util/had";

/**
 * Permintaan dari landing page (Blogger) dihantar dengan navigator.sendBeacon sebagai text/plain,
 * iaitu permintaan CORS "simple" (tiada preflight). Hanya Origin dalam env ASAL_LANDING diterima.
 * Pulang badan JSON yang dihurai, atau Response ralat.
 */
export async function bacaDariLanding(req: Request): Promise<{ badan: unknown; asal: string } | Response> {
  const asal = req.headers.get("origin");
  if (!asalDibenarkan(asal, process.env.ASAL_LANDING) || !asal) return jawapanRalat("Asal tidak dibenarkan", 403);
  const teks = await req.text().catch(() => "");
  if (teks.length > 5000) return jawapanRalat("Permintaan terlalu besar", 413);
  try {
    return { badan: JSON.parse(teks) as unknown, asal };
  } catch {
    return jawapanRalat("Permintaan tidak sah", 400);
  }
}

export function kepalaCors(asal: string): HeadersInit {
  return { "access-control-allow-origin": asal, vary: "Origin" };
}
