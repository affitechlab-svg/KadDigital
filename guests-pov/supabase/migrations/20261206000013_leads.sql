-- Leads dari borang landing page + kiraan lawatan harian ikut sumber (akaun media sosial).
-- Lead hanya disimpan bila pelawat SENDIRI isi borang tempahan. Lawatan disimpan sebagai kiraan sahaja
-- (tiada IP, kuki atau data peribadi). Insert melalui route server (service role) sahaja.

create table lead (
  id uuid primary key default gen_random_uuid(),
  pakej_kod text not null check (pakej_kod in ('mini', 'asas', 'popular', 'premium')),
  nama_customer text not null,
  telefon text not null,
  jenis_majlis text not null default '',
  tajuk_majlis text not null default '',
  tarikh_majlis date,
  lokasi text not null default '',
  anggaran_tetamu text,
  catatan text,
  sumber text not null default 'terus' check (sumber ~ '^[a-z0-9-]{1,30}$'),
  kempen text check (kempen is null or kempen ~ '^[a-z0-9-]{1,40}$'),
  status text not null default 'baru' check (status in ('baru', 'dihubungi', 'jadi_tempahan', 'tak_jadi')),
  nota_admin text not null default '',
  dicipta_pada timestamptz not null default now(),
  dikemas_kini_pada timestamptz not null default now()
);
create index lead_dicipta_idx on lead (dicipta_pada desc);
create trigger lead_cap_masa before update on lead for each row execute function kemas_kini_cap_masa();

create table lawatan_harian (
  tarikh date not null,
  sumber text not null check (sumber ~ '^[a-z0-9-]{1,30}$'),
  bil int not null default 0,
  primary key (tarikh, sumber)
);

alter table lead enable row level security;
alter table lawatan_harian enable row level security;

-- Kebenaran EKSPLISIT (Supabase beri kebenaran lalai; lihat migrasi 0006).
revoke all on lead, lawatan_harian from public, anon, authenticated;
grant select, update, delete on lead to authenticated;
grant select on lawatan_harian to authenticated;
grant all on lead, lawatan_harian to service_role;

create policy lead_admin_baca on lead for select to authenticated using (eh_admin());
create policy lead_admin_ubah on lead for update to authenticated using (eh_admin()) with check (eh_admin());
create policy lead_admin_padam on lead for delete to authenticated using (eh_admin());
create policy lawatan_admin_baca on lawatan_harian for select to authenticated using (eh_admin());

-- Tambah satu lawatan untuk sumber pada hari ini (waktu Malaysia). Dipanggil oleh route server sahaja.
create function tambah_lawatan(p_sumber text) returns void
language sql security definer set search_path = public as $$
  insert into lawatan_harian (tarikh, sumber, bil)
  values ((now() at time zone 'Asia/Kuala_Lumpur')::date, p_sumber, 1)
  on conflict (tarikh, sumber) do update set bil = lawatan_harian.bil + 1;
$$;
revoke all on function tambah_lawatan(text) from public, anon, authenticated;
grant execute on function tambah_lawatan(text) to service_role;
