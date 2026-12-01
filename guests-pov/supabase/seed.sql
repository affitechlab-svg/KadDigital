-- Seed pakej (harga ikut keputusan pemilik, 2026-12-01). Harga dalam sen.
insert into pakej (kod, nama, harga_sen, had_gambar, tempoh_simpan_hari, boleh_video, slaid_maks, kad_tema, susunan) values
  ('asas',     'Asas',     2900,  200,  14,  false, 0,  false, 1),
  ('standard', 'Standard', 9900,  null, 183, false, 0,  true,  2),
  ('premium',  'Premium',  19900, null, 365, true,  50, true,  3);

-- Admin: cipta pengguna di Supabase Studio (Authentication → Add user), kemudian:
--   insert into profil (id, nama) values ('<uuid pengguna>', 'Nama Admin');
