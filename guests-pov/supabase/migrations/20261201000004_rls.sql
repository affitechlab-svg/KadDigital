-- RLS WAJIB pada setiap jadual.
alter table pakej enable row level security;
alter table profil enable row level security;
alter table pesanan enable row level security;
alter table gambar enable row level security;
alter table had_kadar enable row level security;

grant select on pakej to anon, authenticated;
grant select on profil to authenticated;
grant select, insert, update, delete on pesanan, gambar to authenticated;
grant usage on sequence pesanan_no_seq to authenticated;
grant all on pakej, profil, pesanan, gambar, had_kadar to service_role;
grant usage on sequence pesanan_no_seq to service_role;

-- pakej: semua boleh baca; tulis admin sahaja
create policy pakej_baca on pakej for select using (true);
create policy pakej_tulis_admin on pakej for all to authenticated
  using (eh_admin()) with check (eh_admin());

-- profil: baca profil sendiri sahaja (dicipta manual oleh pemilik)
create policy profil_baca_sendiri on profil for select to authenticated using (id = auth.uid());

-- pesanan & gambar: admin sahaja. Tetamu/galeri melalui route handler server (service role).
create policy pesanan_admin on pesanan for all to authenticated
  using (eh_admin()) with check (eh_admin());
create policy gambar_admin on gambar for all to authenticated
  using (eh_admin()) with check (eh_admin());

-- had_kadar: tiada polisi -> tiada akses kecuali service_role / fungsi definer.
