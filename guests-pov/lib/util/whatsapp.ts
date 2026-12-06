import type { KodPakej } from "@/lib/jenis";

/** Nombor WhatsApp perniagaan Guest's POV (sama seperti landing page). */
export const NO_WA_PERNIAGAAN = "601136898377";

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
  for (const kod of ["mini", "asas", "popular", "premium"] as const) {
    if (pakej.startsWith(kod)) hasil.pakej_kod = kod;
  }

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
  pautanInvois?: string;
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
  if (d.pautanInvois) baris.push("", "🧾 *Invois (simpan untuk rekod):*", d.pautanInvois);
  baris.push(
    "",
    `📌 Tetamu boleh upload sehingga ${d.tarikhTutupUpload}.`,
    `📌 Galeri disimpan sehingga ${d.tarikhSimpanHingga}. Sila muat turun ZIP sebelum tarikh itu.`,
    "",
    "Selamat bermajlis! — Guest's POV",
  );
  return baris.join("\n");
}

export interface DataMesejInvois {
  namaCustomer: string;
  kodRujukan: string;
  tajukMajlis: string;
  tarikhMajlis: string;
  namaPakej: string;
  jumlah: string; // contoh "RM10"
  pautanBayar: string;
  bank?: { nama: string; noAkaun: string; pemegang: string };
  adaQr: boolean;
}

/** Invois selepas tempahan: harga, maklumat bayaran & pautan halaman bayaran (upload resit). */
export function binaMesejInvois(d: DataMesejInvois): string {
  const baris = [
    `Assalamualaikum ${d.namaCustomer} 😊`,
    "",
    `Terima kasih kerana menempah Guest's POV! Berikut invois anda:`,
    "",
    `🧾 *Invois ${d.kodRujukan}*`,
    `Majlis: ${d.tajukMajlis} (${d.tarikhMajlis})`,
    `Pakej: ${d.namaPakej}`,
    `*Jumlah: ${d.jumlah}*`,
  ];
  if (d.bank) {
    baris.push("", "🏦 *Online Banking*", `Bank: ${d.bank.nama}`, `No akaun: ${d.bank.noAkaun}`, `Nama: ${d.bank.pemegang}`, `Rujukan: ${d.kodRujukan}`);
  }
  if (d.adaQr) baris.push("", "📱 *DuitNow QR* tersedia di halaman bayaran.");
  baris.push(
    "",
    "Bayar & upload resit di sini:",
    d.pautanBayar,
    "",
    "Selepas bayaran disahkan, kami hantar kad QR & pautan galeri majlis anda. Terima kasih! — Guest's POV",
  );
  return baris.join("\n");
}

export interface DataMesejSusulan {
  namaCustomer: string;
  tajukMajlis: string;
  tarikhMajlis: string | null; // sudah diformat, cth "14 Mac 2027"
  namaPakej: string;
}

/** Follow up lead dari landing page yang isi borang tetapi belum tentu hantar WhatsApp. */
export function binaMesejSusulan(d: DataMesejSusulan): string {
  const majlis = [d.tajukMajlis, d.tarikhMajlis ? `(${d.tarikhMajlis})` : ""].filter(Boolean).join(" ");
  return [
    `Assalamualaikum ${d.namaCustomer} 😊`,
    "",
    `Saya dari Guest's POV. Terima kasih kerana berminat dengan pakej *${d.namaPakej}*${majlis ? ` untuk majlis ${majlis}` : ""}.`,
    "",
    "Nak saya teruskan tempahan? QR boleh siap hari ini juga. Ada apa-apa soalan, tanya je ya!",
  ].join("\n");
}

export function pautanWhatsApp(telefon: string, mesej: string): string {
  return `https://wa.me/${telefon}?text=${encodeURIComponent(mesej)}`;
}
