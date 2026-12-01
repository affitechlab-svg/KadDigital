create function kemas_kini_cap_masa() returns trigger as $$
begin
  new.dikemas_kini_pada = now();
  return new;
end;
$$ language plpgsql;

create trigger pesanan_kemas_kini before update on pesanan
  for each row execute function kemas_kini_cap_masa();

create function eh_admin() returns boolean as $$
  select exists (select 1 from profil where id = auth.uid() and peranan = 'admin');
$$ language sql security definer stable set search_path = public;

-- Rate-limit atomik: pulang true jika masih dalam had.
create function semak_had_kadar(p_kunci text, p_had integer, p_saat integer)
returns boolean as $$
declare
  v_tetingkap timestamptz := to_timestamp(floor(extract(epoch from now()) / p_saat) * p_saat);
  v_kiraan integer;
begin
  insert into had_kadar (kunci, tetingkap, kiraan) values (p_kunci, v_tetingkap, 1)
  on conflict (kunci, tetingkap) do update set kiraan = had_kadar.kiraan + 1
  returning kiraan into v_kiraan;
  delete from had_kadar where tetingkap < now() - interval '1 day';
  return v_kiraan <= p_had;
end;
$$ language plpgsql security definer set search_path = public;

-- Simpan rekod gambar selepas upload — kunci baris pesanan supaya kuota tidak terlebih
-- walaupun ramai tetamu upload serentak. Pulang bilangan baris yang disimpan.
create function simpan_gambar(
  p_slug text,
  p_nama_tetamu text,
  p_caption text,
  p_fail jsonb -- [{ "laluan": "...", "laluan_kecil": "...|null", "jenis": "imej", "jenis_mime": "image/jpeg", "saiz_bait": 123 }]
) returns integer as $$
declare
  v_pesanan pesanan%rowtype;
  v_pakej pakej%rowtype;
  v_sedia integer;
  v_baru integer := jsonb_array_length(p_fail);
begin
  select * into v_pesanan from pesanan where slug_upload = p_slug for update;
  if not found or v_pesanan.status <> 'aktif' or now() > v_pesanan.upload_tutup_pada then
    raise exception 'UPLOAD_DITUTUP';
  end if;
  select * into v_pakej from pakej where kod = v_pesanan.pakej_kod;
  if v_pakej.had_gambar is not null then
    select count(*) into v_sedia from gambar where pesanan_id = v_pesanan.id;
    if v_sedia + v_baru > v_pakej.had_gambar then
      raise exception 'KUOTA_PENUH';
    end if;
  end if;
  if not v_pakej.boleh_video and exists (
    select 1 from jsonb_array_elements(p_fail) f where f->>'jenis' = 'video'
  ) then
    raise exception 'VIDEO_TIDAK_DIBENARKAN';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_fail) f
    where split_part(f->>'laluan', '/', 1) <> v_pesanan.id::text
       or (f->>'laluan_kecil' is not null and split_part(f->>'laluan_kecil', '/', 1) <> v_pesanan.id::text)
  ) then
    raise exception 'LALUAN_TIDAK_SAH';
  end if;

  insert into gambar (pesanan_id, laluan, laluan_kecil, jenis, jenis_mime, saiz_bait, nama_tetamu, caption)
  select v_pesanan.id, f->>'laluan', f->>'laluan_kecil', (f->>'jenis')::jenis_media_t, f->>'jenis_mime',
         (f->>'saiz_bait')::bigint, p_nama_tetamu, nullif(p_caption, '')
  from jsonb_array_elements(p_fail) f;
  return v_baru;
end;
$$ language plpgsql security definer set search_path = public;

-- Fungsi dalaman: hanya service_role (route handler server) boleh panggil.
revoke all on function semak_had_kadar(text, integer, integer) from public;
revoke all on function simpan_gambar(text, text, text, jsonb) from public;
grant execute on function semak_had_kadar(text, integer, integer) to service_role;
grant execute on function simpan_gambar(text, text, text, jsonb) to service_role;
