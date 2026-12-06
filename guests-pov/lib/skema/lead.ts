import { z } from "zod";
import { normalSumber } from "@/lib/util/sumber";
import { normalTelefon } from "@/lib/util/whatsapp";

export const STATUS_LEAD = ["baru", "dihubungi", "jadi_tempahan", "tak_jadi"] as const;

const teks = (maks: number) => z.string().trim().max(maks).optional().transform((v) => v ?? "");
const pilihan = (maks: number) => z.string().trim().max(maks).optional().transform((v) => v || null);

/** Badan POST /api/lead (dari borang landing page). Medan `laman` = perangkap bot (mesti kosong). */
export const skemaLeadMasuk = z.object({
  pakej_kod: z.enum(["mini", "asas", "popular", "premium"]),
  nama_customer: z.string().trim().min(1, "Nama diperlukan").max(80),
  telefon: z
    .string()
    .transform((v) => normalTelefon(v) ?? "")
    .refine((v) => v.length > 0, "No. telefon tidak sah"),
  jenis_majlis: teks(40),
  tajuk_majlis: teks(80),
  tarikh_majlis: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .transform((v) => v ?? null),
  lokasi: teks(120),
  anggaran_tetamu: pilihan(40),
  catatan: pilihan(500),
  sumber: z.unknown().transform((v) => normalSumber(v) ?? "terus"),
  kempen: z.unknown().transform((v) => normalSumber(v, 40, null)),
  laman: z.string().max(0).optional(),
});

export const skemaLawatan = z.object({
  sumber: z.unknown().transform((v) => normalSumber(v) ?? "terus"),
});

/** Admin: kemas kini status & nota lead. */
export const skemaKemasLead = z.object({
  id: z.string().uuid(),
  status: z.enum(STATUS_LEAD),
  nota_admin: z.string().trim().max(500).optional().transform((v) => v ?? ""),
});

/** Senarai asal (Origin) landing page yang dibenarkan menghantar lead, dari env `ASAL_LANDING` (dipisah koma). */
export function asalDibenarkan(asal: string | null, senarai: string | undefined): boolean {
  if (!asal) return false;
  return (senarai ?? "")
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean)
    .includes(asal.replace(/\/$/, ""));
}
