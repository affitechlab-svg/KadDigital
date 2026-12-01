/**
 * Penulis ZIP ringkas, mod STORE (tanpa mampatan — gambar/video sudah dimampat).
 * Setiap fail dibaca penuh dahulu (kira CRC32), kemudian ditulis terus ke strim,
 * jadi memori maksimum ≈ saiz satu fail. Tidak menyokong ZIP64: pemanggil mesti
 * pecahkan arkib supaya jumlah < HAD_BAIT_ZIP (lihat `pecahIkutSaiz`).
 */

export const HAD_BAIT_ZIP = 3_500_000_000; // < 4 GiB had ZIP biasa

const JADUAL_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = JADUAL_CRC[(c ^ data[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function masaDos(d: Date): { masa: number; tarikh: number } {
  return {
    masa: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2),
    tarikh: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

export interface EntriZip {
  nama: string;
  /** Dipanggil sekali, bila tiba giliran fail ini. */
  data: () => Promise<Uint8Array>;
  tarikh?: Date;
}

/** Hasilkan cebisan bait ZIP satu demi satu. */
export async function* janaZip(entri: EntriZip[]): AsyncGenerator<Uint8Array> {
  const enc = new TextEncoder();
  const pusat: Uint8Array[] = [];
  let ofset = 0;

  for (const e of entri) {
    const nama = enc.encode(e.nama);
    const data = await e.data();
    const crc = crc32(data);
    const { masa, tarikh } = masaDos(e.tarikh ?? new Date());

    const kepala = new Uint8Array(30 + nama.length);
    const v = new DataView(kepala.buffer);
    v.setUint32(0, 0x04034b50, true);
    v.setUint16(4, 20, true);
    v.setUint16(6, 0x0800, true); // bit 11: nama fail UTF-8
    v.setUint16(8, 0, true); // store
    v.setUint16(10, masa, true);
    v.setUint16(12, tarikh, true);
    v.setUint32(14, crc, true);
    v.setUint32(18, data.length, true);
    v.setUint32(22, data.length, true);
    v.setUint16(26, nama.length, true);
    kepala.set(nama, 30);

    const cd = new Uint8Array(46 + nama.length);
    const w = new DataView(cd.buffer);
    w.setUint32(0, 0x02014b50, true);
    w.setUint16(4, 20, true);
    w.setUint16(6, 20, true);
    w.setUint16(8, 0x0800, true);
    w.setUint16(10, 0, true);
    w.setUint16(12, masa, true);
    w.setUint16(14, tarikh, true);
    w.setUint32(16, crc, true);
    w.setUint32(20, data.length, true);
    w.setUint32(24, data.length, true);
    w.setUint16(28, nama.length, true);
    w.setUint32(42, ofset, true);
    cd.set(nama, 46);
    pusat.push(cd);

    yield kepala;
    yield data;
    ofset += kepala.length + data.length;
  }

  const saizPusat = pusat.reduce((n, c) => n + c.length, 0);
  for (const c of pusat) yield c;

  const akhir = new Uint8Array(22);
  const a = new DataView(akhir.buffer);
  a.setUint32(0, 0x06054b50, true);
  a.setUint16(8, pusat.length, true);
  a.setUint16(10, pusat.length, true);
  a.setUint32(12, saizPusat, true);
  a.setUint32(16, ofset, true);
  yield akhir;
}

export function strimZip(entri: EntriZip[]): ReadableStream<Uint8Array> {
  const gen = janaZip(entri);
  return new ReadableStream({
    async pull(ctrl) {
      const { value, done } = await gen.next();
      if (done) ctrl.close();
      else ctrl.enqueue(value);
    },
    async cancel() {
      await gen.return(undefined);
    },
  });
}

/** Bahagikan senarai fail kepada kumpulan yang setiap satunya < had bait. */
export function pecahIkutSaiz<T extends { saiz_bait: number }>(fail: T[], had = HAD_BAIT_ZIP): T[][] {
  const kumpulan: T[][] = [];
  let semasa: T[] = [];
  let jumlah = 0;
  for (const f of fail) {
    if (semasa.length > 0 && jumlah + f.saiz_bait > had) {
      kumpulan.push(semasa);
      semasa = [];
      jumlah = 0;
    }
    semasa.push(f);
    jumlah += f.saiz_bait;
  }
  if (semasa.length > 0) kumpulan.push(semasa);
  return kumpulan;
}

/** Nama fail selamat untuk dalam ZIP. */
export function namaFailSelamat(s: string): string {
  return s.normalize("NFKD").replace(/[^\w.\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 40) || "tetamu";
}

/** CSV caption (UTF-8 dengan BOM supaya Excel papar huruf betul). */
export function binaCsvCaption(baris: { fail: string; nama: string; caption: string; masa: string }[]): Uint8Array {
  const sel = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const isi = ["Fail,Nama tetamu,Caption,Masa", ...baris.map((b) => [b.fail, b.nama, b.caption, b.masa].map(sel).join(","))];
  return new TextEncoder().encode(`﻿${isi.join("\r\n")}\r\n`);
}
