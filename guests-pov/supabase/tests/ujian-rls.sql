\set ON_ERROR_STOP 0
insert into auth.users values ('00000000-0000-0000-0000-00000000000a','admin@x'),('00000000-0000-0000-0000-00000000000b','orang@x');
insert into profil (id, nama) values ('00000000-0000-0000-0000-00000000000a','Admin');
insert into pesanan (id,nama_customer,telefon,jenis_majlis,tajuk_majlis,tarikh_majlis,lokasi,pakej_kod,harga_sen,status,dibayar_pada,slug_upload,token_galeri,pin_hash,upload_tutup_pada,simpan_hingga)
values ('11111111-1111-1111-1111-111111111111','Siti','60123456789','Perkahwinan','Aisyah & Hakim','2027-03-14','Shah Alam','asas',2900,'aktif',now(),'slugA','tokA','x',now()+interval '30 days',now()+interval '60 days');
update pakej set had_gambar = 2 where kod = 'asas';

\echo '--- 1. anon tak boleh baca pesanan (jangka 0 / ralat)'
set role anon; select count(*) as anon_pesanan from pesanan; reset role;
\echo '--- 2. pengguna bukan admin: 0 baris'
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select count(*) as bukan_admin_pesanan from pesanan;
\echo '--- 3. bukan admin cuba insert pesanan (jangka ralat RLS)'
insert into pesanan (nama_customer,telefon,jenis_majlis,tajuk_majlis,tarikh_majlis,lokasi,pakej_kod,harga_sen) values ('X','60123456789','A','B','2027-01-01','C','asas',0);
\echo '--- 4. bukan admin panggil simpan_gambar (jangka permission denied)'
select simpan_gambar('slugA','Hacker',null,'[]'::jsonb);
reset role; reset request.jwt.claim.sub;
\echo '--- 4b. anon panggil simpan_gambar / semak_had_kadar (jangka permission denied x2)'
set role anon; select simpan_gambar('slugA','Hacker',null,'[]'::jsonb); select semak_had_kadar('x',1,60); reset role;
\echo '--- 5. admin nampak pesanan (jangka 1)'
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select count(*) as admin_pesanan from pesanan;
\echo '--- 6. anon boleh baca pakej (jangka 4)'
reset role; set role anon; select count(*) as anon_pakej from pakej; reset role;
\echo '--- 7. service_role simpan 2 gambar (jangka 2), kemudian 1 lagi (jangka KUOTA_PENUH)'
set role service_role;
select simpan_gambar('slugA','Mak Long','Tahniah!','[{"laluan":"11111111-1111-1111-1111-111111111111/a.jpg","jenis":"imej","jenis_mime":"image/jpeg","saiz_bait":100},{"laluan":"11111111-1111-1111-1111-111111111111/b.jpg","jenis":"imej","jenis_mime":"image/jpeg","saiz_bait":100}]');
select simpan_gambar('slugA','Pak Su',null,'[{"laluan":"11111111-1111-1111-1111-111111111111/c.jpg","jenis":"imej","jenis_mime":"image/jpeg","saiz_bait":100}]');
\echo '--- 7b. caption berbeza setiap gambar (jangka 2 baris dengan caption berbeza)'
update pakej set had_gambar = null where kod='asas';
select simpan_gambar('slugA','Mak Ngah','Lalai','[{"laluan":"11111111-1111-1111-1111-111111111111/d.jpg","jenis":"imej","jenis_mime":"image/jpeg","saiz_bait":100,"caption":"Gambar pelamin"},{"laluan":"11111111-1111-1111-1111-111111111111/e.jpg","jenis":"imej","jenis_mime":"image/jpeg","saiz_bait":100,"caption":""}]');
select right(laluan,5) as fail, caption from gambar where nama_tetamu='Mak Ngah' order by laluan;
\echo '--- 8. video pada pakej Asas (jangka VIDEO_TIDAK_DIBENARKAN)'
update pakej set had_gambar = null where kod='asas';
select simpan_gambar('slugA','Pak Su',null,'[{"laluan":"11111111-1111-1111-1111-111111111111/v.mp4","jenis":"video","jenis_mime":"video/mp4","saiz_bait":100}]');
\echo '--- 8b. pakej Popular: kuota video berasingan (had_video=1): video 1 OK, video 2 KUOTA_VIDEO_PENUH; imej tidak dikira'
update pakej set had_video = 1 where kod = 'popular';
update pesanan set pakej_kod = 'popular' where slug_upload = 'slugA';
select simpan_gambar('slugA','Zul',null,'[{"laluan":"11111111-1111-1111-1111-111111111111/v1.mp4","jenis":"video","jenis_mime":"video/mp4","saiz_bait":100}]') as video_1;
select simpan_gambar('slugA','Zul',null,'[{"laluan":"11111111-1111-1111-1111-111111111111/v2.mp4","jenis":"video","jenis_mime":"video/mp4","saiz_bait":100}]');
select simpan_gambar('slugA','Zul',null,'[{"laluan":"11111111-1111-1111-1111-111111111111/i9.jpg","jenis":"imej","jenis_mime":"image/jpeg","saiz_bait":100}]') as imej_ok;
update pesanan set pakej_kod = 'asas' where slug_upload = 'slugA';
\echo '--- 9. laluan pesanan lain (jangka LALUAN_TIDAK_SAH)'
select simpan_gambar('slugA','Pak Su',null,'[{"laluan":"22222222-2222-2222-2222-222222222222/x.jpg","jenis":"imej","jenis_mime":"image/jpeg","saiz_bait":100}]');
\echo '--- 10. slug salah (jangka UPLOAD_DITUTUP)'
select simpan_gambar('salah','Pak Su',null,'[]');
\echo '--- 11. had kadar: 3 panggilan had 2 (jangka t,t,f)'
select semak_had_kadar('ip:1',2,60), semak_had_kadar('ip:1',2,60), semak_had_kadar('ip:1',2,60);
reset role;
\echo '--- 11b. log_akses_galeri: anon ditolak; bukan admin 0 baris/ditolak tulis; admin boleh tulis'
set role anon; select count(*) from log_akses_galeri; reset role;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
insert into log_akses_galeri (pesanan_id, admin_id) values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000b');
reset role; reset request.jwt.claim.sub;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into log_akses_galeri (pesanan_id, admin_id) values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000a');
select count(*) as log_admin from log_akses_galeri;
reset role; reset request.jwt.claim.sub;
\echo '--- 12. kekangan aktif_lengkap (jangka ralat)'
insert into pesanan (nama_customer,telefon,jenis_majlis,tajuk_majlis,tarikh_majlis,lokasi,pakej_kod,harga_sen,status) values ('X','60123456789','A','B','2027-01-01','C','asas',0,'aktif');
select kod_rujukan from pesanan;
\echo '--- 13. tetapan_bayaran: anon ditolak; bukan admin 0 baris; admin baca & ubah (jangka ralat, 0, 1, Maybank)'
set role anon; select count(*) from tetapan_bayaran; reset role;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select count(*) as bukan_admin from tetapan_bayaran;
reset role; reset request.jwt.claim.sub;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
update tetapan_bayaran set nama_bank = 'Maybank' where id = 1;
select count(*) as admin_baca, max(nama_bank) as bank from tetapan_bayaran;
reset role; reset request.jwt.claim.sub;
\echo '--- 14. tetapan_bayaran satu baris sahaja (jangka ralat check)'
insert into tetapan_bayaran (id) values (2);
\echo '--- 15. kaedah_dipilih hanya bank/duitnow (jangka ralat)'
update pesanan set kaedah_dipilih = 'tunai' where slug_upload = 'slugA';
\echo '--- 16. invois: pesanan aktif dapat nombor; pesanan baharu dibayar dapat nombor berikutnya; nombor kekal'
select no_invois from pesanan where id = '11111111-1111-1111-1111-111111111111';
insert into pesanan (id,nama_customer,telefon,jenis_majlis,tajuk_majlis,tarikh_majlis,lokasi,pakej_kod,harga_sen) values ('33333333-3333-3333-3333-333333333333','Ali','60123456789','A','B','2027-01-01','C','asas',1000);
select no_invois as belum_bayar from pesanan where id = '33333333-3333-3333-3333-333333333333';
update pesanan set status='aktif', dibayar_pada=now(), slug_upload='slugB', token_galeri='tokB', pin_hash='x', upload_tutup_pada=now()+interval '1 day', simpan_hingga=now()+interval '2 days' where id = '33333333-3333-3333-3333-333333333333';
update pesanan set no_invois = 'INV-PALSU' where id = '33333333-3333-3333-3333-333333333333';
select no_invois as kekal from pesanan where id = '33333333-3333-3333-3333-333333333333';
\echo '--- 17. kiraan_invois: anon & authenticated ditolak (jangka ralat x2)'
set role anon; select * from kiraan_invois; reset role;
set role authenticated; select * from kiraan_invois; reset role;
\echo '--- 18. lead & lawatan_harian: anon ditolak (jangka ralat x3); bukan admin 0 baris'
set role service_role;
insert into lead (pakej_kod,nama_customer,telefon,sumber) values ('mini','Lead A','60123456789','tiktok');
select tambah_lawatan('tiktok'); select tambah_lawatan('tiktok'); select tambah_lawatan('ig');
reset role;
set role anon; select count(*) from lead; reset role;
set role anon; select count(*) from lawatan_harian; reset role;
set role anon; select tambah_lawatan('spam'); reset role;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select count(*) as bukan_admin_lead from lead;
select count(*) as bukan_admin_lawatan from lawatan_harian;
reset role; reset request.jwt.claim.sub;
\echo '--- 19. admin: baca lead (1), lawatan tiktok=2 ig=1, ubah status, tidak boleh insert/panggil tambah_lawatan (jangka ralat x2)'
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select count(*) as admin_lead from lead;
select sumber, bil from lawatan_harian order by sumber;
update lead set status = 'dihubungi' where nama_customer = 'Lead A';
select status from lead where nama_customer = 'Lead A';
insert into lead (pakej_kod,nama_customer,telefon) values ('mini','X','60123456789');
select tambah_lawatan('ig');
reset role; reset request.jwt.claim.sub;
\echo '--- 20. kekangan lead: status & sumber tidak sah (jangka ralat x2)'
update lead set status = 'dibayar' where nama_customer = 'Lead A';
insert into lead (pakej_kod,nama_customer,telefon,sumber) values ('mini','X','601','Tik Tok!');
