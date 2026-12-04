-- Pakej baharu (keputusan pemilik 2026-12-04): Mini RM10 · Asas RM39 · Popular RM69 · Premium RM89.
-- Semua pakej: kad QR digital ikut tema (cetak sendiri), tiada slaid. Video pendek ada kuota sendiri.

alter table pakej add column if not exists had_video integer check (had_video is null or had_video >= 0);
alter table pakej drop constraint if exists pakej_kod_check;

insert into pakej (kod, nama, harga_sen, had_gambar, had_video, tempoh_simpan_hari, boleh_video, slaid_maks, kad_tema, susunan) values
  ('mini',    'Mini',    1000, 50,   0,   7,   false, 0, true, 1),
  ('asas',    'Asas',    3900, 200,  0,   30,  false, 0, true, 2),
  ('popular', 'Popular', 6900, 500,  50,  90,  true,  0, true, 3),
  ('premium', 'Premium', 8900, null, 100, 180, true,  0, true, 4)
on conflict (kod) do update set
  nama = excluded.nama, harga_sen = excluded.harga_sen, had_gambar = excluded.had_gambar,
  had_video = excluded.had_video, tempoh_simpan_hari = excluded.tempoh_simpan_hari,
  boleh_video = excluded.boleh_video, slaid_maks = excluded.slaid_maks, kad_tema = excluded.kad_tema,
  susunan = excluded.susunan;

-- Pesanan pada pakej lama 'standard' (jika ada) dipindah ke 'popular'. Harga snapshot pesanan tidak diubah.
update pesanan set pakej_kod = 'popular' where pakej_kod = 'standard';
delete from pakej where kod not in ('mini', 'asas', 'popular', 'premium');
alter table pakej add constraint pakej_kod_check check (kod in ('mini', 'asas', 'popular', 'premium'));

-- Had saiz fail: video pendek maks 40MB (imej 15MB disemak di server).
update storage.buckets set file_size_limit = 41943040 where id = 'gambar-majlis';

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
  v_imej integer := (select count(*) from jsonb_array_elements(p_fail) f where coalesce(f->>'jenis', 'imej') = 'imej');
  v_video integer := (select count(*) from jsonb_array_elements(p_fail) f where f->>'jenis' = 'video');
begin
  select * into v_pesanan from pesanan where slug_upload = p_slug for update;
  if not found or v_pesanan.status <> 'aktif' or now() > v_pesanan.upload_tutup_pada then
    raise exception 'UPLOAD_DITUTUP';
  end if;
  select * into v_pakej from pakej where kod = v_pesanan.pakej_kod;
  -- Kuota gambar (imej sahaja)
  if v_pakej.had_gambar is not null and v_imej > 0 then
    select count(*) into v_sedia from gambar where pesanan_id = v_pesanan.id and jenis = 'imej';
    if v_sedia + v_imej > v_pakej.had_gambar then
      raise exception 'KUOTA_PENUH';
    end if;
  end if;
  -- Kuota video (berasingan)
  if v_video > 0 then
    if not v_pakej.boleh_video or coalesce(v_pakej.had_video, -1) = 0 then
      raise exception 'VIDEO_TIDAK_DIBENARKAN';
    end if;
    if v_pakej.had_video is not null then
      select count(*) into v_sedia from gambar where pesanan_id = v_pesanan.id and jenis = 'video';
      if v_sedia + v_video > v_pakej.had_video then
        raise exception 'KUOTA_VIDEO_PENUH';
      end if;
    end if;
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
