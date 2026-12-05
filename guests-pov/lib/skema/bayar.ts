import { z } from "zod";

export const MAKS_BAIT_RESIT = 5 * 1024 * 1024;
export const MAKS_BAIT_QR = 2 * 1024 * 1024;
export const MIME_RESIT = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export const MIME_QR = ["image/jpeg", "image/png", "image/webp"] as const;
export const SAMBUNGAN_BAYAR: Record<(typeof MIME_RESIT)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};
export const BUCKET_BAYARAN = "bayaran";

const token = z.string().regex(/^[A-Za-z0-9]{24}$/, "Pautan tidak sah");
const kaedah = z.enum(["bank", "duitnow"], { message: "Sila pilih kaedah bayaran" });

export const skemaMulaResit = z.object({
  token,
  kaedah,
  jenis_mime: z.enum(MIME_RESIT, { message: "Hanya gambar (JPG/PNG/WEBP) atau PDF dibenarkan" }),
  saiz: z.number().int().positive().max(MAKS_BAIT_RESIT, "Fail terlalu besar (maks 5MB)"),
});

export const skemaSahResit = z.object({
  token,
  kaedah,
  laluan: z.string().regex(/^resit\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$/, "Fail tidak sah"),
});

export const skemaTetapanBayaran = z.object({
  nama_bank: z.string().trim().max(60, "Maksimum 60 aksara"),
  no_akaun: z.string().trim().max(30, "Maksimum 30 aksara").regex(/^[0-9 -]*$/, "No akaun hanya nombor"),
  nama_pemegang: z.string().trim().max(80, "Maksimum 80 aksara"),
  catatan: z.string().trim().max(300, "Maksimum 300 aksara"),
  minit_qr: z.coerce.number().int().min(1, "Minimum 1 minit").max(60, "Maksimum 60 minit"),
  nama_perniagaan: z.string().trim().min(1, "Sila isi nama perniagaan").max(80, "Maksimum 80 aksara"),
  no_ssm: z.string().trim().max(40, "Maksimum 40 aksara"),
  alamat: z.string().trim().max(250, "Maksimum 250 aksara"),
  emel: z.union([z.literal(""), z.string().trim().email("E-mel tidak sah").max(120)]),
  telefon: z.string().trim().max(30, "Maksimum 30 aksara").regex(/^[0-9 +-]*$/, "No telefon hanya nombor"),
  nota_cukai: z.string().trim().max(200, "Maksimum 200 aksara"),
  buang_qr: z.enum(["ya", "tidak"]).default("tidak"),
});
