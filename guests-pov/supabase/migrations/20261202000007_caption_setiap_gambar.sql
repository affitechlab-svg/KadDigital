-- Caption berasingan untuk setiap gambar: simpan_gambar kini membaca `caption` dari setiap item p_fail.
-- p_caption kekal sebagai caption lalai (keserasian). Tandatangan fungsi SAMA.

-- Simpan rekod gambar selepas upload — kunci baris pesanan supaya kuota tidak terlebih
-- walaupun ramai tetamu upload serentak. Pulang bilangan baris yang disimpan.
create or replace function simpan_gambar(
  p_slug text,
  p_nama_tetamu text,
  p_caption text,
  p_fail jsonb -- [{ "laluan", "laluan_kecil", "jenis", "jenis_mime", "saiz_bait", "caption" }]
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
         (f->>'saiz_bait')::bigint, p_nama_tetamu,
         coalesce(nullif(btrim(f->>'caption'), ''), nullif(btrim(p_caption), ''))
  from jsonb_array_elements(p_fail) f;
  return v_baru;
end;
$$ language plpgsql security definer set search_path = public;

-- Kebenaran dinyatakan semula secara eksplisit (Supabase beri kebenaran lalai; lihat migrasi 0006).
revoke all on function simpan_gambar(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function simpan_gambar(text, text, text, jsonb) to service_role;
