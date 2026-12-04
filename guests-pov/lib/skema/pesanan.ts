import { z } from "zod";
import { normalTelefon } from "@/lib/util/whatsapp";

const teks = (maks: number, mesej: string) => z.string().trim().min(1, mesej).max(maks, `Maksimum ${maks} aksara`);

export const skemaPesananBaru = z.object({
  pakej_kod: z.enum(["mini", "asas", "popular", "premium"], { message: "Sila pilih pakej" }),
  nama_customer: teks(80, "Sila isi nama customer"),
  telefon: z
    .string()
    .transform((v) => normalTelefon(v) ?? "")
    .refine((v) => v.length > 0, "No. telefon tidak sah"),
  jenis_majlis: teks(40, "Sila isi jenis majlis"),
  tajuk_majlis: teks(80, "Sila isi nama majlis"),
  tarikh_majlis: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Sila pilih tarikh majlis"),
  lokasi: teks(120, "Sila isi lokasi"),
  anggaran_tetamu: z.string().trim().max(40).optional().transform((v) => v || null),
  catatan: z.string().trim().max(500, "Maksimum 500 aksara").optional().transform((v) => v || null),
});
export type PesananBaru = z.infer<typeof skemaPesananBaru>;

export const skemaBayaran = z.object({
  id: z.string().uuid(),
  kaedah_bayaran: z.enum(["DuitNow", "Pindahan bank", "Tunai", "Lain-lain"]),
});

const warnaHex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Warna tidak sah");

const medanKad = {
  tema_kod: z.string().regex(/^[a-z-]{3,30}$/),
  gaya_qr: z.enum(["kotak", "bucu-lembut"]).default("kotak"),
  warna: z.object({ latar: warnaHex, utama: warnaHex, aksen: warnaHex }),
  teks_kad: z.object({
    atas: z.string().trim().max(40),
    tajuk: z.string().trim().min(1, "Tajuk tidak boleh kosong").max(60),
    bawah: z.string().trim().max(60),
    arahan: z.string().trim().max(70),
  }),
};

/** Admin (Studio) — dikenal pasti melalui id pesanan + sesi admin (RLS). */
export const skemaKad = z.object({ id: z.string().uuid(), ...medanKad });

/** Customer (/kad/[token]) — dikenal pasti melalui token galeri rahsia. */
export const skemaKadCustomer = z.object({ token: z.string().regex(/^[A-Za-z0-9]{24}$/), ...medanKad });

export const skemaId = z.string().uuid();

/** Pulang mesej ralat Zod pertama bagi setiap medan. */
export function ralatMedan(e: z.ZodError): Record<string, string> {
  const r: Record<string, string> = {};
  for (const i of e.issues) {
    const k = String(i.path[0] ?? "_");
    if (!r[k]) r[k] = i.message;
  }
  return r;
}
