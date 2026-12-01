create sequence pesanan_no_seq start 1001;

create table pesanan (
  id uuid primary key default gen_random_uuid(),
  kod_rujukan text not null unique default ('GP-' || nextval('pesanan_no_seq')::text),
  nama_customer text not null check (char_length(nama_customer) between 1 and 80),
  telefon text not null check (telefon ~ '^[0-9]{9,15}$'), -- format antarabangsa tanpa '+', cth 60123456789
  jenis_majlis text not null check (char_length(jenis_majlis) between 1 and 40),
  tajuk_majlis text not null check (char_length(tajuk_majlis) between 1 and 80),
  tarikh_majlis date not null,
  lokasi text not null check (char_length(lokasi) between 1 and 120),
  anggaran_tetamu text,
  catatan text check (catatan is null or char_length(catatan) <= 500),
  pakej_kod text not null references pakej (kod),
  harga_sen integer not null check (harga_sen >= 0), -- salinan harga semasa tempahan
  status status_pesanan_t not null default 'baru',
  dibayar_pada timestamptz,
  kaedah_bayaran text,
  tema_kod text not null default 'pastel-ceria',
  warna jsonb not null default '{}'::jsonb,
  teks_kad jsonb not null default '{}'::jsonb,
  slug_upload text unique,
  token_galeri text unique,
  pin_hash text,
  upload_tutup_pada timestamptz,
  simpan_hingga timestamptz,
  dicipta_pada timestamptz not null default now(),
  dikemas_kini_pada timestamptz not null default now(),
  constraint aktif_lengkap check (
    status <> 'aktif' or (
      dibayar_pada is not null and slug_upload is not null and token_galeri is not null
      and pin_hash is not null and upload_tutup_pada is not null and simpan_hingga is not null
    )
  )
);
create index pesanan_status_idx on pesanan (status, tarikh_majlis);

create table gambar (
  id uuid primary key default gen_random_uuid(),
  pesanan_id uuid not null references pesanan (id) on delete cascade,
  laluan text not null unique, -- {pesanan_id}/{uuid}.{ext} dalam bucket gambar-majlis
  laluan_kecil text, -- thumbnail JPEG yang dijana di pelayar tetamu (null jika gagal, cth HEIC)
  jenis jenis_media_t not null default 'imej',
  jenis_mime text not null,
  saiz_bait bigint not null check (saiz_bait > 0),
  nama_tetamu text not null check (char_length(nama_tetamu) between 1 and 60),
  caption text check (caption is null or char_length(caption) <= 500),
  dipilih_slaid boolean not null default false,
  disembunyi boolean not null default false,
  dicipta_pada timestamptz not null default now()
);
create index gambar_pesanan_idx on gambar (pesanan_id, dicipta_pada desc);

-- Had kadar (rate-limit) untuk upload tetamu & cubaan PIN galeri.
create table had_kadar (
  kunci text not null,
  tetingkap timestamptz not null,
  kiraan integer not null default 0,
  primary key (kunci, tetingkap)
);
