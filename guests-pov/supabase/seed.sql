-- Seed pakej (keputusan pemilik 2026-12-04). Harga dalam sen. had_gambar/had_video null = tanpa had.
-- Migrasi 0010 sudah memasukkan baris yang sama; seed ini selamat diulang.
insert into pakej (kod, nama, harga_sen, had_gambar, had_video, tempoh_simpan_hari, boleh_video, slaid_maks, kad_tema, susunan) values
  ('mini',    'Mini',    1000, 50,   0,   7,   false, 0, true, 1),
  ('asas',    'Asas',    3900, 200,  0,   30,  false, 0, true, 2),
  ('popular', 'Popular', 6900, 500,  50,  90,  true,  0, true, 3),
  ('premium', 'Premium', 8900, null, 100, 180, true,  0, true, 4)
on conflict (kod) do nothing;

-- Admin: cipta pengguna di Supabase Studio (Authentication → Add user), kemudian:
--   insert into profil (id, nama) values ('<uuid pengguna>', 'Nama Admin');
