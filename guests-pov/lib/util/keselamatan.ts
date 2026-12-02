import { createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { customAlphabet } from "nanoid";

const abjadSlug = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 10);
const abjadToken = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789", 24);

/** Slug pendek untuk QR tetamu (mudah ditaip jika QR rosak). */
export const janaSlug = (): string => abjadSlug();
/** Token panjang & rahsia untuk galeri tuan rumah. */
export const janaToken = (): string => abjadToken();

export function janaPin(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashPin(pin: string): string {
  const garam = randomBytes(16).toString("hex");
  const hash = scryptSync(pin, garam, 32).toString("hex");
  return `scrypt$${garam}$${hash}`;
}

export function sahkanPin(pin: string, simpanan: string | null): boolean {
  if (!simpanan || !/^\d{6}$/.test(pin)) return false;
  const [algo, garam, hash] = simpanan.split("$");
  if (algo !== "scrypt" || !garam || !hash) return false;
  const cuba = scryptSync(pin, garam, 32);
  const asal = Buffer.from(hash, "hex");
  return asal.length === cuba.length && timingSafeEqual(asal, cuba);
}

export function hmac(rahsia: string, data: string): string {
  return createHmac("sha256", rahsia).update(data).digest("base64url");
}

export type JenisAkses = "customer" | "admin";
const KOD_JENIS: Record<JenisAkses, string> = { customer: "c", admin: "a" };

/** Nilai kuki galeri: `${token}.${tamatMs}.${jenis}.${tandatangan}` — jenis c = customer (PIN), a = admin (bantuan). */
export function tandatanganKukiGaleri(rahsia: string, token: string, tamatMs: number, jenis: JenisAkses = "customer"): string {
  const j = KOD_JENIS[jenis];
  return `${token}.${tamatMs}.${j}.${hmac(rahsia, `galeri:${token}:${tamatMs}:${j}`)}`;
}

/** Pulang jenis akses jika kuki sah & belum tamat, jika tidak null. */
export function sahkanKukiGaleri(
  rahsia: string,
  nilai: string | undefined,
  token: string,
  kiniMs: number = Date.now(),
): JenisAkses | null {
  if (!nilai) return null;
  const [t, tamat, j, tt] = nilai.split(".");
  if (t !== token || !tamat || !tt || (j !== "c" && j !== "a")) return null;
  const tamatMs = Number(tamat);
  if (!Number.isFinite(tamatMs) || tamatMs < kiniMs) return null;
  const jangka = hmac(rahsia, `galeri:${token}:${tamatMs}:${j}`);
  const a = Buffer.from(tt);
  const b = Buffer.from(jangka);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return j === "a" ? "admin" : "customer";
}

export const namaKukiGaleri = (token: string): string => `gp_galeri_${token.slice(0, 8)}`;

/** Hash IP (tidak menyimpan IP mentah) untuk kunci had kadar. */
export function hashIp(rahsia: string, ip: string): string {
  return hmac(rahsia, `ip:${ip}`).slice(0, 22);
}
