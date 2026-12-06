export type KodPakej = "mini" | "asas" | "popular" | "premium";
export type StatusPesanan = "baru" | "aktif" | "tamat" | "batal";
export type JenisMedia = "imej" | "video";

export interface Pakej {
  kod: KodPakej;
  nama: string;
  harga_sen: number;
  had_gambar: number | null; // imej sahaja; null = tanpa had
  had_video: number | null; // null = tanpa had, 0 = tiada video
  tempoh_simpan_hari: number;
  boleh_video: boolean;
  slaid_maks: number;
  kad_tema: boolean;
  susunan: number;
}

export interface WarnaKad {
  latar: string;
  utama: string;
  aksen: string;
}

export interface TeksKad {
  atas?: string;
  tajuk?: string;
  bawah?: string;
  arahan?: string;
}

export interface Pesanan {
  id: string;
  kod_rujukan: string;
  nama_customer: string;
  telefon: string;
  jenis_majlis: string;
  tajuk_majlis: string;
  tarikh_majlis: string; // YYYY-MM-DD
  lokasi: string;
  anggaran_tetamu: string | null;
  catatan: string | null;
  pakej_kod: KodPakej;
  harga_sen: number;
  status: StatusPesanan;
  dibayar_pada: string | null;
  kaedah_bayaran: string | null;
  tema_kod: string;
  gaya_qr: "kotak" | "bucu-lembut";
  benarkan_sokongan: boolean;
  warna: Partial<WarnaKad>;
  teks_kad: TeksKad;
  slug_upload: string | null;
  token_galeri: string | null;
  pin_hash: string | null;
  upload_tutup_pada: string | null;
  simpan_hingga: string | null;
  token_bayar: string | null;
  resit_laluan: string | null;
  resit_dihantar_pada: string | null;
  kaedah_dipilih: KaedahBayar | null;
  no_invois: string | null;
  invois_pada: string | null;
  dicipta_pada: string;
}

export type KaedahBayar = "bank" | "duitnow";

export interface TetapanBayaran {
  nama_bank: string;
  no_akaun: string;
  nama_pemegang: string;
  qr_laluan: string | null;
  catatan: string;
  minit_qr: number;
  nama_perniagaan: string;
  no_ssm: string;
  alamat: string;
  emel: string;
  telefon: string;
  nota_cukai: string;
  dikemas_pada: string;
}

export interface Gambar {
  id: string;
  pesanan_id: string;
  laluan: string;
  laluan_kecil: string | null;
  jenis: JenisMedia;
  jenis_mime: string;
  saiz_bait: number;
  nama_tetamu: string;
  caption: string | null;
  dipilih_slaid: boolean;
  disembunyi: boolean;
  dicipta_pada: string;
}

export type StatusLead = "baru" | "dihubungi" | "jadi_tempahan" | "tak_jadi";

export interface Lead {
  id: string;
  pakej_kod: KodPakej;
  nama_customer: string;
  telefon: string;
  jenis_majlis: string;
  tajuk_majlis: string;
  tarikh_majlis: string | null;
  lokasi: string;
  anggaran_tetamu: string | null;
  catatan: string | null;
  sumber: string;
  kempen: string | null;
  status: StatusLead;
  nota_admin: string;
  dicipta_pada: string;
  dikemas_kini_pada: string;
}

export interface LawatanHarian {
  tarikh: string;
  sumber: string;
  bil: number;
}
