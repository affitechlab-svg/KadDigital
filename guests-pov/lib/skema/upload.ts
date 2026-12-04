import { z } from "zod";

export const MAKS_FAIL_SEKALI = 20;
export const MAKS_BAIT_IMEJ = 15 * 1024 * 1024;
export const MAKS_BAIT_VIDEO = 40 * 1024 * 1024; // video pendek (±15 saat)

export const MIME_IMEJ = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"] as const;
export const MIME_VIDEO = ["video/mp4", "video/quicktime"] as const;
const MIME = [...MIME_IMEJ, ...MIME_VIDEO] as const;

export const SAMBUNGAN: Record<(typeof MIME)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
};

export const jenisDariMime = (m: string): "imej" | "video" => (m.startsWith("video/") ? "video" : "imej");
export const hadSaiz = (m: string): number => (m.startsWith("video/") ? MAKS_BAIT_VIDEO : MAKS_BAIT_IMEJ);

const slug = z.string().regex(/^[a-z2-9]{10}$/, "Pautan tidak sah");

export const skemaMulaUpload = z.object({
  slug,
  fail: z
    .array(
      z.object({
        jenis_mime: z.enum(MIME),
        saiz: z.number().int().positive(),
        ada_kecil: z.boolean(),
      }),
    )
    .min(1, "Pilih sekurang-kurangnya satu gambar")
    .max(MAKS_FAIL_SEKALI, `Maksimum ${MAKS_FAIL_SEKALI} fail sekali hantar`),
});

const laluan = z.string().regex(/^[0-9a-f-]{36}\/(kecil\/)?[0-9a-f-]{36}\.[a-z0-9]{3,4}$/);

export const skemaSahUpload = z.object({
  slug,
  nama_tetamu: z.string().trim().min(1, "Sila tulis nama anda").max(60, "Nama terlalu panjang"),
  // Caption peringkat atas: keserasian lama (digunakan jika fail tiada caption sendiri).
  caption: z.string().trim().max(500, "Caption maksimum 500 aksara").default(""),
  fail: z
    .array(
      z.object({
        laluan,
        laluan_kecil: laluan.nullable(),
        jenis_mime: z.enum(MIME),
        saiz: z.number().int().positive(),
        caption: z.string().trim().max(500, "Caption maksimum 500 aksara").default(""),
      }),
    )
    .min(1)
    .max(MAKS_FAIL_SEKALI),
});
