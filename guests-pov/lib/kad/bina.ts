import QRCode from "qrcode";
import type { TeksKad, WarnaKad } from "@/lib/jenis";
import { senaraiFon, urlGoogleFonts, type Fon, type JenisHiasan, type TemaKad } from "@/lib/kad/tema";

/** Kanvas kad: nisbah kertas siri-A (A6 kad meja / A4 standee guna reka sama). */
export const LEBAR = 1000;
export const TINGGI = 1414;

export interface OpsyenKad {
  tema: TemaKad;
  warna?: Partial<WarnaKad>;
  teks: Required<TeksKad>;
  urlQr: string;
  gayaQr?: GayaQr;
  /** CSS @font-face (base64) untuk eksport PNG; kosong = rujuk Google Fonts melalui @import. */
  cssFon?: string;
}

export function eskapXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Pecah teks kepada baris pendek (maks `lebar` aksara, maks `maks` baris). */
export function pecahBaris(teks: string, lebar: number, maks: number, pecahDan = false): string[] {
  const t = teks.trim();
  if (t.length <= lebar) return [t];
  const dan = t.split(/\s+&\s+/);
  if (pecahDan && dan.length === 2 && maks >= 2) return [`${dan[0]} &`, dan[1]!];
  const baris: string[] = [];
  let semasa = "";
  for (const kata of t.split(/\s+/)) {
    if (semasa && `${semasa} ${kata}`.length > lebar) {
      baris.push(semasa);
      semasa = kata;
    } else semasa = semasa ? `${semasa} ${kata}` : kata;
  }
  if (semasa) baris.push(semasa);
  if (baris.length > maks) {
    const potong = baris.slice(0, maks);
    potong[maks - 1] = `${potong[maks - 1]!.slice(0, lebar - 1)}…`;
    return potong;
  }
  return baris;
}

function atributFon(f: Fon, saiz: number): string {
  const gaya = f.italik ? ' font-style="italic"' : "";
  return `font-family="'${f.keluarga}', sans-serif" font-weight="${f.berat}" font-size="${saiz}"${gaya}`;
}

export type GayaQr = "kotak" | "bucu-lembut";
export const SENARAI_GAYA_QR: { kod: GayaQr; nama: string }[] = [
  { kod: "kotak", nama: "Kotak (klasik)" },
  { kod: "bucu-lembut", nama: "Bucu lembut" },
];

/** Satu modul petak dengan bucu bulat (jejari j, unit modul). */
function modulBulat(c: number, r: number, j: number): string {
  const s = 1 - 2 * j;
  return `M${c + j} ${r}h${s}a${j} ${j} 0 0 1 ${j} ${j}v${s}a${j} ${j} 0 0 1 -${j} ${j}h-${s}a${j} ${j} 0 0 1 -${j} -${j}v-${s}a${j} ${j} 0 0 1 ${j} -${j}z`;
}

/** Laluan SVG modul QR (koordinat unit modul). */
export function laluanQr(url: string, gaya: GayaQr = "kotak"): { laluan: string; saiz: number } {
  const qr = QRCode.create(url, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  let d = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!qr.modules.get(r, c)) continue;
      d += gaya === "bucu-lembut" ? modulBulat(c, r, 0.3) : `M${c} ${r}h1v1h-1z`;
    }
  }
  return { laluan: d, saiz: n };
}

function rawakBenih(benih: number): () => number {
  let s = benih;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hiasan(jenis: JenisHiasan, w: WarnaKad): string {
  switch (jenis) {
    case "konfeti": {
      const r = rawakBenih(7);
      const warna = [w.aksen, "#ffd166", "#8fd1a8", "#b9a2f0"];
      let s = `<rect x="30" y="30" width="${LEBAR - 60}" height="${TINGGI - 60}" rx="48" fill="none" stroke="${w.aksen}" stroke-width="6" stroke-dasharray="2 22" stroke-linecap="round"/>`;
      for (let i = 0; i < 46; i++) {
        const atas = i % 2 === 0;
        const x = 60 + r() * (LEBAR - 120);
        const y = atas ? 60 + r() * 120 : TINGGI - 180 + r() * 110;
        const c = warna[i % warna.length];
        s += i % 3 === 0
          ? `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="16" height="16" rx="4" fill="${c}" transform="rotate(${(r() * 90).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`
          : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(6 + r() * 8).toFixed(1)}" fill="${c}"/>`;
      }
      return s;
    }
    case "daun": {
      const ranting = (tx: number, ty: number, putar: number) => {
        let d = `<g transform="translate(${tx} ${ty}) rotate(${putar})" fill="${w.aksen}"><path d="M0 0 C60 60 120 140 160 260" stroke="${w.aksen}" stroke-width="5" fill="none"/>`;
        for (let i = 0; i < 7; i++) {
          const t = i / 7;
          const x = 160 * t ** 1.1;
          const y = 260 * t;
          d += `<ellipse cx="${x + 26}" cy="${y}" rx="34" ry="13" transform="rotate(${30 + i * 4} ${x + 26} ${y})" opacity="0.85"/>`;
          d += `<ellipse cx="${x - 22}" cy="${y + 14}" rx="30" ry="12" transform="rotate(${-40 + i * 3} ${x - 22} ${y + 14})" opacity="0.6"/>`;
        }
        return `${d}</g>`;
      };
      return `${ranting(70, 40, -20)}${ranting(LEBAR - 48, TINGGI - 26, 185)}<rect x="40" y="40" width="${LEBAR - 80}" height="${TINGGI - 80}" fill="none" stroke="${w.aksen}" stroke-width="2" opacity="0.6"/>`;
    }
    case "bingkai-emas": {
      const intan = (x: number, y: number) => `<path d="M${x} ${y - 18}l18 18-18 18-18-18z" fill="${w.aksen}"/>`;
      return `<rect x="40" y="40" width="${LEBAR - 80}" height="${TINGGI - 80}" fill="none" stroke="${w.aksen}" stroke-width="4"/>
<rect x="62" y="62" width="${LEBAR - 124}" height="${TINGGI - 124}" fill="none" stroke="${w.aksen}" stroke-width="1.5"/>
${intan(LEBAR / 2, 62)}${intan(LEBAR / 2, TINGGI - 62)}${intan(62, TINGGI / 2)}${intan(LEBAR - 62, TINGGI / 2)}`;
    }
    case "bunga": {
      const bunga = (cx: number, cy: number, s: number, c: string) => {
        let g = "";
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          g += `<circle cx="${(cx + Math.cos(a) * 26 * s).toFixed(1)}" cy="${(cy + Math.sin(a) * 26 * s).toFixed(1)}" r="${(22 * s).toFixed(1)}" fill="${c}" opacity="0.85"/>`;
        }
        return `${g}<circle cx="${cx}" cy="${cy}" r="${(13 * s).toFixed(1)}" fill="#ffd8a8"/>`;
      };
      const daun = (x: number, y: number, p: number) => `<ellipse cx="${x}" cy="${y}" rx="40" ry="15" fill="#9cbf9a" transform="rotate(${p} ${x} ${y})"/>`;
      return `${daun(150, 70, 20)}${daun(60, 170, 70)}${bunga(90, 90, 1.6, w.aksen)}${bunga(200, 60, 1, "#f6c6cd")}${bunga(60, 220, 0.9, "#f6c6cd")}
${daun(LEBAR - 150, TINGGI - 70, 20)}${daun(LEBAR - 60, TINGGI - 170, 70)}${bunga(LEBAR - 90, TINGGI - 90, 1.6, w.aksen)}${bunga(LEBAR - 200, TINGGI - 60, 1, "#f6c6cd")}${bunga(LEBAR - 60, TINGGI - 220, 0.9, "#f6c6cd")}`;
    }
    case "garis":
      return `<rect x="50" y="50" width="${LEBAR - 100}" height="${TINGGI - 100}" fill="none" stroke="${w.utama}" stroke-width="3"/><line x1="440" y1="268" x2="560" y2="268" stroke="${w.utama}" stroke-width="3"/>`;
    case "jalur":
      return `<rect x="0" y="0" width="${LEBAR}" height="28" fill="${w.aksen}"/><rect x="0" y="${TINGGI - 150}" width="${LEBAR}" height="150" fill="${w.utama}"/>`;
    case "ringkas":
      return `<rect x="36" y="36" width="${LEBAR - 72}" height="${TINGGI - 72}" rx="40" fill="none" stroke="${w.utama}" stroke-opacity="0.15" stroke-width="4"/>`;
  }
}

/** Bina SVG kad QR lengkap sebagai rentetan. Fungsi tulen — sama di server & pelayar. */
export function binaSvgKad(o: OpsyenKad): string {
  const w: WarnaKad = { ...o.tema.warna, ...o.warna };
  const { tema } = o;
  const qr = laluanQr(o.urlQr, o.gayaQr);
  const kotakQr = 540;
  const pad = 36;
  const xQr = (LEBAR - kotakQr) / 2;
  const yQr = 520;
  const skalaQr = (kotakQr - pad * 2) / qr.saiz;

  const tajukMentah = tema.hurufBesarTajuk ? o.teks.tajuk.toUpperCase() : o.teks.tajuk;
  const barisTajuk = pecahBaris(tajukMentah, tema.hurufBesarTajuk ? 14 : 17, 2, true);
  const saizTajuk = Math.round(92 * tema.skalaTajuk * (barisTajuk.length > 1 ? 0.82 : 1));
  const yTajuk = barisTajuk.length > 1 ? 300 : 345;
  const tajuk = barisTajuk
    .map((b, i) => `<text x="${LEBAR / 2}" y="${yTajuk + i * saizTajuk * 1.08}" text-anchor="middle" fill="${w.utama}" ${atributFon(tema.fonTajuk, saizTajuk)}${tema.hurufBesarTajuk ? ' letter-spacing="6"' : ""}>${eskapXml(b)}</text>`)
    .join("");
  const arahan = pecahBaris(o.teks.arahan, 34, 2)
    .map((b, i) => `<text x="${LEBAR / 2}" y="${1150 + i * 50}" text-anchor="middle" fill="${w.utama}" ${atributFon(tema.fonTeks, 40)}>${eskapXml(b)}</text>`)
    .join("");
  const warnaKaki = tema.hiasan === "jalur" ? w.latar : w.utama;
  const gaya = o.cssFon ?? `@import url('${eskapXml(urlFonUntuk(tema))}');`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LEBAR} ${TINGGI}" width="${LEBAR}" height="${TINGGI}">
<style>${gaya}</style>
<rect width="${LEBAR}" height="${TINGGI}" fill="${w.latar}"/>
${hiasan(tema.hiasan, w)}
<text x="${LEBAR / 2}" y="230" text-anchor="middle" fill="${w.aksen}" ${atributFon(tema.fonTeks, 42)} letter-spacing="3">${eskapXml(o.teks.atas)}</text>
${tajuk}
<text x="${LEBAR / 2}" y="470" text-anchor="middle" fill="${w.utama}" fill-opacity="0.8" ${atributFon(tema.fonTeks, 36)}>${eskapXml(o.teks.bawah)}</text>
<rect x="${xQr}" y="${yQr}" width="${kotakQr}" height="${kotakQr}" rx="36" fill="#ffffff" stroke="${w.aksen}" stroke-width="5"/>
<g transform="translate(${xQr + pad} ${yQr + pad}) scale(${skalaQr.toFixed(4)})"><path d="${qr.laluan}" fill="#111111"${o.gayaQr === "bucu-lembut" ? "" : ' shape-rendering="crispEdges"'}/></g>
${arahan}
<text x="${LEBAR / 2}" y="${TINGGI - 98}" text-anchor="middle" fill="${warnaKaki}" fill-opacity="0.75" font-family="'Nunito', sans-serif" font-weight="800" font-size="28">📸 guest's pov</text>
</svg>`;
}

function urlFonUntuk(tema: TemaKad): string {
  return urlGoogleFonts([...senaraiFon(tema), { keluarga: "Nunito", berat: 800 }]);
}

/** Teks lalai kad berdasarkan pesanan (boleh diubah dalam studio). */
export function teksLalai(p: { jenis_majlis: string; tajuk_majlis: string; tarikh: string; lokasi: string }, simpanan: TeksKad = {}): Required<TeksKad> {
  return {
    atas: simpanan.atas ?? p.jenis_majlis,
    tajuk: simpanan.tajuk ?? p.tajuk_majlis,
    bawah: simpanan.bawah ?? `${p.tarikh} · ${p.lokasi}`.slice(0, 60),
    arahan: simpanan.arahan ?? "Scan & kongsi gambar serta ucapan anda untuk kami",
  };
}
