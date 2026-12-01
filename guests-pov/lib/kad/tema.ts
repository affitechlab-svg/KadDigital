import type { WarnaKad } from "@/lib/jenis";

export type JenisHiasan = "konfeti" | "daun" | "bingkai-emas" | "bunga" | "garis" | "jalur" | "ringkas";

export interface Fon {
  keluarga: string;
  berat: number;
  italik?: boolean;
}

export interface TemaKad {
  kod: string;
  nama: string;
  warna: WarnaKad;
  fonTajuk: Fon;
  fonTeks: Fon;
  hiasan: JenisHiasan;
  /** Skala saiz tajuk (fon skrip perlu lebih besar). */
  skalaTajuk: number;
  hurufBesarTajuk?: boolean;
}

export const TEMA_RINGKAS: TemaKad = {
  kod: "ringkas",
  nama: "Ringkas (pakej Asas)",
  warna: { latar: "#ffffff", utama: "#2d1b3d", aksen: "#ff6f61" },
  fonTajuk: { keluarga: "Nunito", berat: 800 },
  fonTeks: { keluarga: "Nunito", berat: 600 },
  hiasan: "ringkas",
  skalaTajuk: 1,
};

export const SENARAI_TEMA: TemaKad[] = [
  {
    kod: "pastel-ceria",
    nama: "Pastel Ceria",
    warna: { latar: "#fff8f2", utama: "#2d1b3d", aksen: "#ff6f61" },
    fonTajuk: { keluarga: "Fredoka", berat: 600 },
    fonTeks: { keluarga: "Nunito", berat: 700 },
    hiasan: "konfeti",
    skalaTajuk: 1,
  },
  {
    kod: "sage-rustik",
    nama: "Sage Rustik",
    warna: { latar: "#f4f1e8", utama: "#3f4f3a", aksen: "#6b7d4f" },
    fonTajuk: { keluarga: "Cormorant Garamond", berat: 600, italik: true },
    fonTeks: { keluarga: "Cormorant Garamond", berat: 600 },
    hiasan: "daun",
    skalaTajuk: 1.15,
  },
  {
    kod: "emas-klasik",
    nama: "Emas Klasik",
    warna: { latar: "#14213d", utama: "#f8f1e1", aksen: "#d4af37" },
    fonTajuk: { keluarga: "Playfair Display", berat: 600 },
    fonTeks: { keluarga: "Montserrat", berat: 500 },
    hiasan: "bingkai-emas",
    skalaTajuk: 1,
  },
  {
    kod: "bunga-blush",
    nama: "Bunga Blush",
    warna: { latar: "#fdf0f0", utama: "#7a3e48", aksen: "#e59aa5" },
    fonTajuk: { keluarga: "Great Vibes", berat: 400 },
    fonTeks: { keluarga: "Nunito", berat: 700 },
    hiasan: "bunga",
    skalaTajuk: 1.35,
  },
  {
    kod: "minimal-hitam",
    nama: "Minimal Hitam",
    warna: { latar: "#ffffff", utama: "#111111", aksen: "#111111" },
    fonTajuk: { keluarga: "Montserrat", berat: 600 },
    fonTeks: { keluarga: "Montserrat", berat: 500 },
    hiasan: "garis",
    skalaTajuk: 0.8,
    hurufBesarTajuk: true,
  },
  {
    kod: "korporat-biru",
    nama: "Korporat Biru",
    warna: { latar: "#ffffff", utama: "#0f2a5c", aksen: "#1f6feb" },
    fonTajuk: { keluarga: "Montserrat", berat: 700 },
    fonTeks: { keluarga: "Montserrat", berat: 500 },
    hiasan: "jalur",
    skalaTajuk: 0.85,
  },
];

export function cariTema(kod: string, bolehTema: boolean): TemaKad {
  if (!bolehTema) return TEMA_RINGKAS;
  return SENARAI_TEMA.find((t) => t.kod === kod) ?? SENARAI_TEMA[0]!;
}

/** Semua keluarga fon yang digunakan — untuk dimuatkan dari Google Fonts. */
export function senaraiFon(tema: TemaKad): Fon[] {
  return [tema.fonTajuk, tema.fonTeks];
}

export function urlGoogleFonts(fon: Fon[]): string {
  const unik = new Map<string, Set<string>>();
  for (const f of fon) {
    const s = unik.get(f.keluarga) ?? new Set<string>();
    s.add(`${f.italik ? 1 : 0},${f.berat}`);
    unik.set(f.keluarga, s);
  }
  const bahagian = [...unik].map(([k, s]) => {
    const varian = [...s].sort().join(";");
    return `family=${k.replace(/ /g, "+")}:ital,wght@${varian}`;
  });
  return `https://fonts.googleapis.com/css2?${bahagian.join("&")}&display=block`;
}
