-- Invois & bayaran: tetapan akaun bank / QR DuitNow (satu baris), token halaman bayaran dan resit customer.
-- Status 'dibayar' (aktif) KEKAL hanya ditukar oleh admin; customer cuma upload resit.

create table tetapan_bayaran (
  id int primary key default 1 check (id = 1),
  nama_bank text not null default '',
  no_akaun text not null default '',
  nama_pemegang text not null default '',
  qr_laluan text,                          -- fail QR DuitNow dalam bucket 'bayaran' (tetapan/...)
  catatan text not null default '',
  minit_qr int not null default 5 check (minit_qr between 1 and 60),
  dikemas_pada timestamptz not null default now()
);
insert into tetapan_bayaran (id) values (1);

alter table tetapan_bayaran enable row level security;

-- Kebenaran EKSPLISIT (Supabase beri kebenaran lalai; lihat migrasi 0006).
revoke all on tetapan_bayaran from public, anon, authenticated;
grant select, update on tetapan_bayaran to authenticated;
grant all on tetapan_bayaran to service_role;

create policy tetapan_bayaran_admin_baca on tetapan_bayaran for select to authenticated using (eh_admin());
create policy tetapan_bayaran_admin_ubah on tetapan_bayaran for update to authenticated
  using (eh_admin()) with check (eh_admin());

-- Pesanan: token halaman bayaran + resit.
alter table pesanan
  add column token_bayar text unique,
  add column resit_laluan text,
  add column resit_dihantar_pada timestamptz,
  add column kaedah_dipilih text check (kaedah_dipilih in ('bank', 'duitnow'));

-- Isi token untuk pesanan sedia ada (24 aksara hex).
update pesanan set token_bayar = substr(replace(gen_random_uuid()::text, '-', ''), 1, 24) where token_bayar is null;

-- Storan resit & QR: bucket peribadi. Upload customer melalui signed upload URL (service role).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bayaran', 'bayaran', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

create policy bayaran_admin_baca on storage.objects
  for select to authenticated using (bucket_id = 'bayaran' and eh_admin());
create policy bayaran_admin_tulis on storage.objects
  for insert to authenticated with check (bucket_id = 'bayaran' and eh_admin());
create policy bayaran_admin_ubah on storage.objects
  for update to authenticated using (bucket_id = 'bayaran' and eh_admin());
create policy bayaran_admin_padam on storage.objects
  for delete to authenticated using (bucket_id = 'bayaran' and eh_admin());
