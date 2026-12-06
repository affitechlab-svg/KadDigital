# PROGRESS — Guest's POV (sistem operasi)

Legenda: ✅ Siap · 🔄 Dalam proses · ⬜ Belum

## G0 — Rangka, database & keselamatan ✅
- [x] Projek Next.js berasingan (`guests-pov/`), dikecualikan daripada lint/typecheck/test root
- [x] 5 migrasi (enum, jadual, fungsi, RLS, storan) + seed harga pakej
- [x] RLS aktif pada semua jadual; fungsi dalaman service_role sahaja
- [x] Diuji pada Postgres tulen + stub: 12 ujian keselamatan/kuota lulus (`supabase/tests/`)

## G1 — Admin & tempahan ✅
- [x] Log masuk admin (pendaftaran ditutup, profil dicipta manual), guard middleware (bukan admin → 404)
- [x] Senarai tempahan (tapis status, carian), tempahan baharu dengan **tampal mesej WhatsApp**
- [x] Tandakan dibayar → slug, token, PIN (hash), tarikh tutup/simpan; batal tempahan

## G2 — Kad QR & penghantaran ✅
- [x] 6 tema + kad ringkas (Asas), ubah warna & teks, simpan
- [x] Muat turun PNG A6/A4 300dpi (font sebenar) + SVG; halaman kad untuk customer
- [x] Mesej WhatsApp siap (kad, upload, galeri, PIN, slaid, tarikh) + salin; jana semula PIN
- [x] QR semua tema dinyahkod semula dengan OpenCV → pautan tepat

## G3 — Upload tetamu ✅
- [x] `/u/[slug]` mobile-first, warna ikut tema; keadaan belum aktif / ditutup / penuh
- [x] Signed upload URL, thumbnail di pelayar, kuota dikunci dalam DB, rate-limit IP
- [x] Pembersihan selepas gagal hanya padam fail yang belum berdaftar (tidak boleh padam fail orang lain)

## G4 — Galeri, ZIP & slaid ✅
- [x] PIN (rate-limit 5/15 min) → kuki bertandatangan 7 hari; admin buka tanpa PIN
- [x] Grid gambar + caption, sembunyi, pilih slaid (maks 50, Premium), halaman 120/halaman
- [x] ZIP strim (+ `caption-ucapan.csv`, pecah automatik < 3.5GB); slaid skrin penuh
- [x] Proses tamat tempoh (padam fail + status tamat)

## G5 — QA ✅ (dengan had)
- [x] `pnpm lint`, `typecheck`, `build`, `test` (18 ujian) lulus
- [x] Aliran penuh dalam pelayar (`pnpm test:aliran`) lulus; 360px tiada scroll mendatar
- [x] Rahsia server tiada dalam bundle pelayar
- [ ] **Belum: ujian pada projek Supabase SEBENAR** (Docker/Supabase tidak tersedia dalam sandbox). Lihat README.

## G5b — Supabase production ✅
- [x] Projek `guests-pov` Singapura (akaun berasingan), migrasi 0001–0006 + seed
- [x] Pendaftaran awam ditutup; ujian keselamatan production 6/6 lulus

## G6 — Deploy Vercel ✅
- [x] Projek Vercel `guests-pov`, 5 env production, `site_url` Auth Supabase = URL Vercel
- [x] https://guests-pov.vercel.app: `/admin/masuk` 200, `/admin` → log masuk, link salah → 404, awam tanpa log masuk Vercel

## G7 — Admin + ujian majlis sebenar ⬜ (SETERUSNYA — Prompt G7)
- [x] Akaun admin dicipta (profil admin)
- [ ] Semua AC [P] dalam `docs/ACCEPTANCE-CRITERIA.md` lulus (ujian majlis sebenar dari telefon)
- [x] Invois & halaman bayaran (bank / DuitNow QR + pemasa + upload resit) — migrasi 0011 di production (2026-12-05)
- [x] Admin: banner & tapisan "Resit perlu disemak" + pratonton resit (2026-12-05)
- [x] Invois hitam putih INV-YYYY-NNNN (kod siap, 2026-12-05)
- [ ] Invois: migrasi 0012 di production + deploy (menunggu izin pemilik)
- [ ] Pemilik isi akaun bank + upload QR DuitNow di `/admin/tetapan`, uji bayaran sebenar
- [x] Leads landing page + lawatan ikut akaun (`?dari=`) + `/admin/leads` (kod siap & diuji, 2026-12-06)
- [x] Leads: migrasi 0013 + env `ASAL_LANDING` + deploy di production (tanpa invois, 2026-12-06)
- [ ] Pemilik upload XML baharu ke Blogger + link `?dari=` di bio setiap akaun
- [ ] ⚠️ Deploy seterusnya dari branch membawa kod invois: jalankan migrasi 0012 dahulu

## G8 — Domain sendiri (pilihan) ⬜ · G9 — Naik taraf pelan sebelum pelanggan berbayar ⬜

## Ditangguh (belum dibina)
- Bayaran online automatik (ToyyibPay)
- Cron automatik tamat tempoh (kini butang manual)
- Pemampatan/penukaran HEIC di server (HEIC disimpan asal; thumbnail mungkin tiada di Chrome)
