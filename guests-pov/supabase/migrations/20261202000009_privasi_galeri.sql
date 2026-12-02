-- Privasi galeri: admin hanya boleh buka galeri jika customer benarkan (lalai: TIDAK),
-- dan setiap akses admin direkod untuk dilihat oleh customer.

alter table pesanan add column benarkan_sokongan boolean not null default false;

create table log_akses_galeri (
  id uuid primary key default gen_random_uuid(),
  pesanan_id uuid not null references pesanan (id) on delete cascade,
  admin_id uuid not null references auth.users (id),
  dicipta_pada timestamptz not null default now()
);
create index log_akses_galeri_pesanan_idx on log_akses_galeri (pesanan_id, dicipta_pada desc);

alter table log_akses_galeri enable row level security;

-- Kebenaran EKSPLISIT (Supabase beri kebenaran lalai; lihat migrasi 0006).
revoke all on log_akses_galeri from public, anon, authenticated;
grant select, insert on log_akses_galeri to authenticated;
grant all on log_akses_galeri to service_role;

create policy log_akses_admin_baca on log_akses_galeri for select to authenticated using (eh_admin());
create policy log_akses_admin_tulis on log_akses_galeri for insert to authenticated
  with check (eh_admin() and admin_id = auth.uid());
