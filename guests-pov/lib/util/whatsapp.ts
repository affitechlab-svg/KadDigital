import type { KodPakej } from "@/lib/jenis";

/** Tukar nombor tempatan kepada format wa.me: "012-345 6789" -> "60123456789". */
export function normalTelefon(input: string): string | null {
  let d = input.replace(/[^0-9]/g, "");
  if (d.startsWith("0")) d = `6${d}`;
  if (!d.startsWith("6") && d.length >= 9 && d.length <= 10) d = `60${d}`;
  return /^[0-9]{10,15}$/.test(d) ? d : null;
}

const BULAN: Record<string, number> = {
  januari: 1, februari: 2, mac: 3, april: 4, mei: 5, jun: 6,
  julai: 7, ogos: 8, september: 9, oktober: 10, november: 11, disember: 12,
};

export interface HasilHurai {
  pakej_kod?: KodPakej;
  nama_customer?: string;
  telefon?: string;
  jenis_majlis?: string;
  tajuk_majlis?: string;
  tarikh_majlis?: string; // YYYY-MM-DD
  lokasi?: string;
  anggaran_tetamu?: string;
  catatan?: string;
}

/**
 * Hurai mesej "TEMPAHAN BAHARU" yang dijana oleh borang landing page
 * (landing/guests-pov/index.html). Medan yang tiada dibiarkan kosong.
 */
export function huraiMesejTempahan(mesej: string): HasilHurai {
  const medan = new Map<string, string>();
  for (const baris of mesej.split(/\r?\n/)) {
    const m = baris.match(/^\s*\*?([^*:]+?)\s*:\*?\s*(.*)$/);
    if (m?.[1] && m[2] !== undefined) medan.set(m[1].trim().toLowerCase(), m[2].trim());
  }
  const hasil: HasilHurai = {};

  const pakej = medan.get("pakej")?.toLowerCase() ?? "";
  if (pakej.startsWith("asas")) hasil.pakej_kod = "asas";
  else if (pakej.startsWith("standard")) hasil.pakej_kod = "standard";
  else if (pakej.startsWith("premium")) hasil.pakej_kod = "premium";

  const isi = (kunci: string, sasaran: keyof HasilHurai) => {
    const v = medan.get(kunci);
    if (v) (hasil as Record<string, string>)[sasaran] = v;
  };
  isi("nama", "nama_customer");
  isi("jenis majlis", "jenis_majlis");
  isi("nama majlis", "tajuk_majlis");
  isi("lokasi", "lokasi");
  isi("anggaran tetamu", "anggaran_tetamu");
  isi("catatan", "catatan");

  const tel = medan.get("telefon");
  if (tel) hasil.telefon = normalTelefon(tel) ?? tel;

  const tarikh = medan.get("tarikh")?.toLowerCase().match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/);
  if (tarikh?.[1] && tarikh[2] && tarikh[3]) {
    const bulan = BULAN[tarikh[2]];
    if (bulan) {
      hasil.tarikh_majlis = `${tarikh[3]}-${String(bulan).padStart(2, "0")}-${tarikh[1].padStart(2, "0")}`;
    }
  }
  return hasil;
}

export interface DataMesejHantar {
  namaCustomer: string;
  kodRujukan: string;
  tajukMajlis: string;
  pautanKad: string;
  pautanUpload: string;
  pautanGaleri: string;
  pin: string;
  tarikhTutupUpload: string;
  tarikhSimpanHingga: string;
  pautanSlaid?: string;
}

export function binaMesejHantar(d: DataMesejHantar): string {
  const baris = [
    `Assalamualaikum ${d.namaCustomer} 😊`,
    "",
    `Terima kasih! Tempahan *${d.kodRujukan}* untuk *${d.tajukMajlis}* telah disahkan.`,
    "",
    "*1. Kad QR untuk majlis* (muat turun & cetak):",
    d.pautanKad,
    "",
    "*2. Pautan upload tetamu* (sama seperti dalam QR, boleh dikongsi dalam group WhatsApp):",
    d.pautanUpload,
    "",
    "*3. Galeri peribadi anda:*",
    d.pautanGaleri,
    `PIN galeri: *${d.pin}* (jangan kongsi dengan tetamu)`,
  ];
  if (d.pautanSlaid) baris.push("", "*4. Slaid skrin dewan* (pilih 50 gambar dalam galeri dahulu):", d.pautanSlaid);
  baris.push(
    "",
    `📌 Tetamu boleh upload sehingga ${d.tarikhTutupUpload}.`,
    `📌 Galeri disimpan sehingga ${d.tarikhSimpanHingga}. Sila muat turun ZIP sebelum tarikh itu.`,
    "",
    "Selamat bermajlis! — Guest's POV",
  );
  return baris.join("\n");
}

export function pautanWhatsApp(telefon: string, mesej: string): string {
  return `https://wa.me/${telefon}?text=${encodeURIComponent(mesej)}`;
}
