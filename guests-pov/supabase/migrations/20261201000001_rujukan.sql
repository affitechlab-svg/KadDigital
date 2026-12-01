-- Guest's POV — enum & jadual rujukan. Lihat docs/DATA-MODEL.md.
create extension if not exists pgcrypto;

create type status_pesanan_t as enum ('baru', 'aktif', 'tamat', 'batal');
create type jenis_media_t as enum ('imej', 'video');

-- Pakej & harga: SATU sumber kebenaran harga (jangan hardcode dalam UI).
create table pakej (
  kod text primary key check (kod in ('asas', 'standard', 'premium')),
  nama text not null,
  harga_sen integer not null check (harga_sen >= 0),
  had_gambar integer check (had_gambar is null or had_gambar > 0), -- null = tanpa had
  tempoh_simpan_hari integer not null check (tempoh_simpan_hari > 0),
  boleh_video boolean not null default false,
  slaid_maks integer not null default 0 check (slaid_maks >= 0),
  kad_tema boolean not null default false, -- false = kad QR ringkas sahaja
  susunan integer not null default 0
);

-- Admin sahaja log masuk. Baris profil dicipta MANUAL (tiada trigger daftar automatik),
-- supaya pendaftaran rawak tidak boleh jadi admin.
create table profil (
  id uuid primary key references auth.users (id) on delete cascade,
  nama text not null default '',
  peranan text not null default 'admin' check (peranan in ('admin')),
  dicipta_pada timestamptz not null default now()
);
