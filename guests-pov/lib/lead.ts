import type { LawatanHarian, Lead } from "@/lib/jenis";

export interface BarisSumber {
  sumber: string;
  lawatan7: number;
  lawatan30: number;
  lead30: number;
  tempahan30: number;
  /** Peratus lead daripada lawatan 30 hari (null jika tiada lawatan). */
  kadar: number | null;
}

/** Akaun media sosial lazim (untuk pautan sedia salin di admin). */
export const SUMBER_LAZIM = ["tiktok", "ig", "fb", "wa-status", "threads"] as const;

export const LABEL_STATUS_LEAD: Record<Lead["status"], string> = {
  baru: "🆕 Baru",
  dihubungi: "💬 Dah dihubungi",
  jadi_tempahan: "✅ Jadi tempahan",
  tak_jadi: "✖ Tak jadi",
};

/**
 * Ringkasan setiap sumber. `lawatan` = baris lawatan_harian 30 hari terakhir;
 * `leads` = lead 30 hari terakhir; `dari7` = tarikh (YYYY-MM-DD) permulaan tetingkap 7 hari.
 */
export function ringkasSumber(
  lawatan: LawatanHarian[],
  leads: Pick<Lead, "sumber" | "status">[],
  dari7: string,
): BarisSumber[] {
  const peta = new Map<string, BarisSumber>();
  const baris = (s: string) => {
    let b = peta.get(s);
    if (!b) peta.set(s, (b = { sumber: s, lawatan7: 0, lawatan30: 0, lead30: 0, tempahan30: 0, kadar: null }));
    return b;
  };
  for (const l of lawatan) {
    const b = baris(l.sumber);
    b.lawatan30 += l.bil;
    if (l.tarikh >= dari7) b.lawatan7 += l.bil;
  }
  for (const l of leads) {
    const b = baris(l.sumber);
    b.lead30 += 1;
    if (l.status === "jadi_tempahan") b.tempahan30 += 1;
  }
  for (const b of peta.values()) b.kadar = b.lawatan30 > 0 ? Math.round((b.lead30 / b.lawatan30) * 1000) / 10 : null;
  return [...peta.values()].sort((a, b) => b.lawatan30 + b.lead30 * 10 - (a.lawatan30 + a.lead30 * 10));
}
