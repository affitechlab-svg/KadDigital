import { binaSvgKad, type OpsyenKad } from "@/lib/kad/bina";

/**
 * Pratonton kad (boleh digunakan di server & client). Semua teks pengguna telah
 * dieskap oleh binaSvgKad, jadi selamat dimasukkan sebagai HTML.
 */
export function PratontonKad({ opsyen, className = "" }: { opsyen: Omit<OpsyenKad, "cssFon">; className?: string }) {
  return (
    <div
      className={`overflow-hidden rounded-lg shadow-xl [&>svg]:block [&>svg]:h-auto [&>svg]:w-full ${className}`}
      role="img"
      aria-label={`Kad QR: ${opsyen.teks.tajuk}`}
      dangerouslySetInnerHTML={{ __html: binaSvgKad(opsyen) }}
    />
  );
}
