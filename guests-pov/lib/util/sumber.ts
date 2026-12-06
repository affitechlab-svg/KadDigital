/**
 * Bersihkan nama sumber/kempen: huruf kecil, nombor & sengkang sahaja; kosong → `lalai`.
 * Logik yang sama digunakan dalam skrip landing page (landing/guests-pov/index.html, `normalSumber`).
 */
export function normalSumber(v: unknown, maks = 30, lalai: string | null = "terus"): string | null {
  const s = String(v ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maks)
    .replace(/-+$/, "");
  return s || lalai;
}
