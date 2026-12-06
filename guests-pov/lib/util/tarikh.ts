/** Semua tarikh majlis ditafsir dalam waktu Malaysia (UTC+8, tiada DST). */
const OFSET_MY_MS = 8 * 60 * 60 * 1000;

/** Penghujung hari (23:59:59 MYT) bagi `tarikh` (YYYY-MM-DD) + `tambahHari`. */
export function hujungHariMy(tarikh: string, tambahHari: number): Date {
  const [t, b, h] = tarikh.split("-").map(Number);
  if (!t || !b || !h) throw new Error(`Tarikh tidak sah: ${tarikh}`);
  const utc = Date.UTC(t, b - 1, h + tambahHari, 23, 59, 59);
  return new Date(utc - OFSET_MY_MS);
}

/** Upload tetamu dibuka sehingga 7 hari selepas majlis (FAQ landing page). */
export const HARI_UPLOAD_SELEPAS_MAJLIS = 7;

/** Tempoh simpanan galeri dikira SELEPAS upload ditutup (bukan dari tarikh majlis). */
export function kiraTarikhPesanan(tarikhMajlis: string, tempohSimpanHari: number) {
  return {
    upload_tutup_pada: hujungHariMy(tarikhMajlis, HARI_UPLOAD_SELEPAS_MAJLIS).toISOString(),
    simpan_hingga: hujungHariMy(tarikhMajlis, HARI_UPLOAD_SELEPAS_MAJLIS + tempohSimpanHari).toISOString(),
  };
}

const BULAN = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogos", "Sep", "Okt", "Nov", "Dis"];
const BULAN_PENUH = [
  "Januari", "Februari", "Mac", "April", "Mei", "Jun",
  "Julai", "Ogos", "September", "Oktober", "November", "Disember",
];

/** Format `YYYY-MM-DD` atau cap masa ISO kepada tarikh Malaysia, cth "14 Mac 2027". */
export function formatTarikh(iso: string, penuh = false): string {
  const ms = iso.length === 10 ? Date.parse(`${iso}T00:00:00Z`) : Date.parse(iso) + OFSET_MY_MS;
  const d = new Date(ms);
  const bulan = (penuh ? BULAN_PENUH : BULAN)[d.getUTCMonth()];
  return `${d.getUTCDate()} ${bulan} ${d.getUTCFullYear()}`;
}

export function formatRinggit(sen: number): string {
  return `RM${(sen / 100).toFixed(sen % 100 === 0 ? 0 : 2)}`;
}

export function formatSaiz(bait: number): string {
  if (bait >= 1024 ** 3) return `${(bait / 1024 ** 3).toFixed(1)} GB`;
  if (bait >= 1024 ** 2) return `${(bait / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bait / 1024))} KB`;
}

/** Tarikh hari ini di Malaysia (`YYYY-MM-DD`), dengan anjakan hari pilihan. */
export function hariIniMy(tambahHari = 0, kini = new Date()): string {
  return new Date(kini.getTime() + OFSET_MY_MS + tambahHari * 86_400_000).toISOString().slice(0, 10);
}

/** Bilangan hari dari hari ini (MYT) ke `tarikh` (`YYYY-MM-DD`). Negatif = sudah lepas. */
export function hariLagi(tarikh: string, kini = new Date()): number {
  return Math.round((Date.parse(`${tarikh}T00:00:00Z`) - Date.parse(`${hariIniMy(0, kini)}T00:00:00Z`)) / 86_400_000);
}
