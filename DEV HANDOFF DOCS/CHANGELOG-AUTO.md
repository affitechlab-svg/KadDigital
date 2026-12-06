# Log Pembangunan Automatik — KadDigital

## [2026-08-23 05:35] — Fasa 0: Scaffold Next.js
- **Fasa:** Fasa 0 — Scaffold
- **Buat apa:** Cipta rangka projek Next.js 15 (App Router, TypeScript strict,
  `noUncheckedIndexedAccess`), Tailwind v4 dengan token Nocturne sebagai CSS variable
  global, ESLint (flat config, `next/core-web-vitals` + `next/typescript`) + Prettier,
  skrip `dev/build/lint/typecheck/test/test:e2e`. Bina struktur folder kosong
  (`.gitkeep`) ikut `02-TECH-STACK.md §3`. Pasang Vitest + Playwright dengan satu
  ujian smoke setiap satu, kedua-duanya lulus. Tiada komponen UI, tiada panggilan
  Supabase, tiada halaman selain `/` — ikut skop Fasa 0.
- **Fail disentuh:** `package.json`, `tsconfig.json`, `eslint.config.mjs`,
  `.prettierrc.json`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`,
  `.env.example`, `.gitignore`, `vitest.config.ts`, `lib/util/asap.test.ts`,
  `playwright.config.ts`, `e2e/asap.spec.ts`, struktur folder kosong `/app/*`,
  `/komponen/*`, `/lib/*`, `/supabase/*`, `README.md`
- **Migrasi DB:** tiada
- **Env baru:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
  `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `TOYYIBPAY_SECRET_KEY`,
  `TOYYIBPAY_CATEGORY_CODE`, `TOYYIBPAY_CALLBACK_SECRET`, `RESEND_API_KEY`,
  `CRON_SECRET` (semua kosong dalam `.env.example`, belum digunakan dalam kod)
- **Diuji:** `pnpm lint` ✅ · `pnpm typecheck` ✅ · `pnpm build` ✅ · `pnpm test`
  (Vitest, 1 ujian) ✅ · `pnpm test:e2e` (Playwright, 1 ujian) ✅ · `pnpm dev` disahkan
  jalan & screenshot 390×844 mengesahkan tema Nocturne (latar `#161826`, aksen
  `#9184d9`, teks `#e9e9ed`) terpapar dengan betul.
- **Belum siap / TODO:** Fasa 1 (component library Nocturne + `/kitchen-sink`) belum
  bermula.
- **Beza dari dokumen:** Pakej `next` yang dipasang oleh `create-next-app@latest` ialah
  v16.x (bukan v15.x seperti dikehendaki `02-TECH-STACK.md §2`) — sudah dipin semula ke
  `^15.4.0` (terpasang: 15.5.23) selepas scaffold. Ditambah `eslint-config-prettier`,
  `prettier`, `@eslint/eslintrc` (untuk `FlatCompat` — diperlukan kerana
  `eslint-config-next` masih format eslintrc lama), `@vitejs/plugin-react`, `jsdom` —
  semua ini sokongan tooling yang diminta eksplisit dalam skop Fasa 0
  ("ESLint + Prettier", "Vitest + Playwright") tetapi tiada dalam senarai pakej
  `02-TECH-STACK.md §2`; tiada pakej produk/runtime ditambah di luar senarai.

## [2026-08-23 05:45] — Fasa 1: Component library (Nocturne)
- **Fasa:** Fasa 1 — Component library (Nocturne)
- **Buat apa:** Bina 22 komponen presentational dalam `/komponen/ui`: `Butang` (4 varian +
  loading/disabled), `Input`, `TextArea`, `Pilihan` (select), `Toggle`, `RadioKad`, `Chip`,
  `KadPakej`, `KadPilihan`, `PenunjukLangkah`, `BarAtas`, `Amaran`, `Ralat`, `Kosong`,
  `Memuat` (skeleton), `Modal`, `Sheet` (guna elemen native `<dialog>` untuk fokus-trap &
  Esc-to-close percuma), `Jadual`, `Paginasi`, `KadStat`, `MuatNaikFail` (drag/drop +
  pratonton + had saiz), `PetakWarna`, `TogolBahasa`. Semua props-only, tiada `fetch`/
  Supabase. Bina halaman dev `/kitchen-sink` yang paparkan setiap komponen dalam pelbagai
  keadaan. Tambah util kecil `lib/util/cn.ts` (gabung className, tiada pakej luar
  ditambah untuk ini).
- **Fail disentuh:** `komponen/ui/*.tsx` (22 fail), `lib/util/cn.ts`,
  `app/kitchen-sink/page.tsx`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** `pnpm lint` ✅ · `pnpm typecheck` ✅ · `pnpm build` ✅ · `pnpm test` ✅ ·
  screenshot `/kitchen-sink` pada 360px & 1280px (tiada elemen terpotong) · Modal & Sheet
  diuji buka/tutup dengan Playwright · navigasi papan kekunci (Tab) disahkan — fokus
  kelihatan jelas (outline aksen ungu) pada butang.
- **Belum siap / TODO:** Fasa 2 (`<KadJemputan>` + 4 motion + `/kad-lab`) belum bermula.
- **Beza dari dokumen:** tiada.

## [2026-08-23 05:55] — Fasa 2: Komponen Kad + 4 motion
- **Fasa:** Fasa 2 — Komponen Kad + 4 motion
- **Buat apa:** Bina `<KadJemputan pesanan tema mod="pratonton"|"awam" />` sebagai SATU
  sumber render kad (CLAUDE.md §3.2). Komponen sokongan: `Pembukaan` (4 motion — Sampul,
  Tirai, Bidai, Larut — sentuh untuk buka, overlay hilang lepas animasi via `setTimeout`
  sepadan tempoh transisi, butang Ulang pembukaan), `TitikPenunjuk` (indeks aktif dari
  `scrollTop/clientHeight` throttle rAF, klik → `child.offsetTop`), `ButangMuzik` (tiada
  autoplay), `Taburan` (kelopak/hati/tiada, warna ikut tema), `BentukGambar` (gerbang/
  bulat/segi), `HalamanUtama`, `HalamanTempat`, `HalamanKataKata` (hanya bila
  `bilHalaman=4` & ada `kataTeks`), `HalamanPeta` (Waze/Maps + borang RSVP UI-sahaja,
  dimatikan bila `mod="pratonton"`, + butang WhatsApp). Setup 5 pasangan huruf tetap
  (`lib/tema/fonts.ts`) via `next/font/google` dan helper `gayaTemaKad()` yang suntik
  tema sebagai CSS variable (`--kad-latar`, `--kad-aksen`, `--kad-teks`, dll.) pada bekas
  kad sahaja — tidak ditulis ke Tailwind config. Bina fixture data (`lib/fixture/data.ts`)
  ikut `04-DATA-MODEL.md §6.4` (contoh-kahwin, contoh-korporat) + 3 preset tema
  (`lib/fixture/tema-preset.ts`) untuk demo di `/kad-lab`. Bekas scroll guna
  `scroll-snap-type: y mandatory` dan seksyen `height:100%` bekas (bukan `100vh`).
- **Fail disentuh:** `komponen/kad/*.tsx` (10 fail), `lib/fixture/jenis.ts`,
  `lib/fixture/data.ts`, `lib/fixture/tema-preset.ts`, `lib/tema/jenis.ts`,
  `lib/tema/fonts.ts`, `lib/tema/suntik.ts`, `lib/util/tarikh.ts`, `app/kad-lab/page.tsx`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** `pnpm lint` ✅ · `pnpm typecheck` ✅ · `pnpm build` ✅ · `pnpm test` ✅ ·
  `grep -rl "KadJemputan("` sahkan hanya `KadJemputan.tsx` sendiri (tiada salinan JSX
  kad) · screenshot Chromium 1280px: kad tertutup (Sampul), kad terbuka (HalamanUtama,
  HalamanTempat, HalamanKataKata, HalamanPeta dengan borang RSVP & WhatsApp), tukar
  pesanan+tema ke set korporat (palet biru, huruf Inter) — motion & bilangan halaman
  kekal ikut pilihan berasingan, warna/huruf tema bertukar serentak tanpa reload.
- **Belum siap / TODO:** Ukuran CLS sebenar (Lighthouse) dan ujian Safari iOS sebenar
  belum dapat dijalankan dalam sandbox ini (hanya Chromium tersedia) — ditangguh & ditanda
  eksplisit dalam `PROGRESS.md` untuk disahkan semasa Fasa 8 (Local QA). Penghantaran RSVP
  sebenar (`POST /api/rsvp`), Supabase, dan penjana palet (`POST /api/palet`) sengaja
  belum dibina — di luar skop Fasa 2.
- **Beza dari dokumen:** Reka bentuk "overlay hilang bila animasi tamat" (09-BUILD-PHASES
  §Fasa 2) dilaksanakan sebagai overlay mutlak di atas kandungan kad (bukan halaman
  scroll-snap berasingan) supaya "halaman 0" benar-benar hilang selepas dibuka —
  ditafsir dari perkataan "overlay" dalam spesifikasi, bukan keputusan produk baru.

## [2026-08-23 06:10] — Fasa 3: Static pages guna seed data
- **Fasa:** Fasa 3 — Static pages guna seed data
- **Buat apa:** Bina semua 36 laluan dari `03-SITEMAP-ROUTING.md §1`: 6 awam, 4 auth
  (UI sahaja), 9 skrin aliran cipta (`/buat/pakej` + 8 langkah `/buat/demo/*`), `/i/[slug]`
  (kad awam sebenar untuk `contoh-kahwin`/`contoh-korporat` + 4 halaman keadaan ikut
  `03-SITEMAP §3`), 5 skrin dashboard client, 6 skrin admin desktop. Aliran cipta guna
  `DrafPesananProvider` — React Context dalam memori sahaja (BUKAN `localStorage`, ikut
  larangan `CLAUDE.md §3.9`) untuk kongsi state merentasi 8 langkah; hilang bila refresh
  secara sengaja kerana belum ada DB (autosave sebenar dibina Fasa 5). Tambah fixture:
  `pakej.ts` (bentuk sama jadual DB), `motion.ts`, `muzik.ts`, `admin.ts` (senarai pesanan/
  client/bayaran/RSVP/permintaan motion), `draf.ts` (state wizard + mapper ke
  `PesananFixture` untuk pratonton guna `<KadJemputan>` yang sama).
- **Fail disentuh:** ~40 fail baru merentasi `app/(awam)/*`, `app/(auth)/*`,
  `app/(client)/buat/*`, `app/(client)/dashboard/*`, `app/(admin)/admin/*`, `app/i/[slug]`,
  `komponen/awam/*`, `komponen/buat/*`, `komponen/kad/HalamanKeadaanKad.tsx`,
  `lib/fixture/{pakej,motion,muzik,admin,draf}.ts`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** `pnpm lint` ✅ · `pnpm typecheck` ✅ · `pnpm build` (32 laluan Next.js) ✅ ·
  `pnpm test` ✅ · `curl` semua 36 laluan → HTTP 200 (tiada 404 tak sengaja) · Playwright
  hujung-ke-hujung: `/` → Mula → daftar → 8 langkah (isi maklumat, rujukan, jana semula
  tema, motion, sentuhan, pratonton, bayar) → selesai → dashboard, tiada terperangkap,
  screenshot disahkan setiap langkah · admin diuji 1280px (sidebar nav, jadual, kad stat)
  · `grep` sahkan tiada import Supabase sebenar (hanya sebutan dalam komen `// Fasa 4`).
- **Belum siap / TODO:** Auth sebenar, Supabase, upload sebenar, penjana palet sebenar,
  bayaran sebenar — semua sengaja di luar skop Fasa 3, dibina bermula Fasa 4.
- **Beza dari dokumen:** Laluan aliran cipta guna segmen `/buat/demo/*` (bukan
  `/buat/[id]/*` sebenar) kerana `09-BUILD-PHASES.md §Fasa 3` sendiri menetapkan
  `/buat/demo/maklumat` dsb. sebagai laluan Fasa 3 (id sebenar datang Fasa 5 bila DB
  wujud) — konsisten dengan dokumen, bukan penyimpangan.

## [2026-08-23 12:00] — Fasa 4: Database & Auth (Supabase lokal) — KOD SIAP, BELUM DISAHKAN PENUH
- **Fasa:** Fasa 4 — Database & Auth (Supabase lokal)
- **Buat apa:** Tulis 6 migrasi SQL bernombor (`supabase/migrations/`): enum + profil +
  pakej + motion; jadual `pesanan` teras + indeks; `media`/`bayaran`/`rsvp`/
  `permintaan_motion`/`log_admin`; 6 fungsi & trigger (`set_dikemas_pada`,
  `jana_no_rujukan`, `semak_had_atur_cara`, `jana_slug`, `terbitkan_pesanan`,
  `dapatkan_kad`, `hantar_rsvp`, `tangani_pengguna_baharu`); RLS pada **setiap** jadual;
  Storage buckets (`rujukan`, `subjek` peribadi; `muzik-pustaka`, `awam` awam) + polisi.
  Tulis `seed.sql` (3 pakej, 4 motion, 2 pesanan contoh `terbit`, 2 akaun demo). Tulis
  pelanggan Supabase browser (`lib/supabase/pelayar.ts`) & server
  (`lib/supabase/pelayan.ts`), `middleware.ts` (sesi `/buat/*`, `/dashboard/*`,
  `/admin/*` + semakan peranan admin), `app/not-found.tsx`. Sambung Auth sebenar:
  `/daftar` (`signUp`), `/masuk` (`signInWithPassword` + redirect `?seterusnya=`),
  `/lupa-kata-laluan` (`resetPasswordForEmail`), `/tetapkan-kata-laluan`
  (`updateUser`), log keluar (`signOut`) di `/dashboard/akaun` (skrin ini juga kini baca/
  tulis `profil` sebenar). Tambah `lib/skema/auth.ts` (Zod). Tukar `/harga` dan
  `/buat/pakej` daripada fixture ke jadual `pakej` sebenar (`lib/supabase/pakej.ts`
  memetakan baris DB snake_case → bentuk `PakejFixture` sedia ada, supaya komponen
  paparan tidak berubah). Tulis ujian RLS automatik (`supabase/tests/rls.test.ts`)
  guna `@supabase/supabase-js` sebenar — reka bentuk langkau (`describe.skipIf`) dengan
  mesej jelas bila Supabase tempatan tiada, supaya `pnpm test` tidak gagal/tersekat di
  persekitaran tanpa Docker.
- **Fail disentuh:** `supabase/migrations/*.sql` (6 fail), `supabase/seed.sql`,
  `supabase/tests/rls.test.ts`, `lib/supabase/{pelayar,pelayan,pakej}.ts`,
  `lib/skema/auth.ts`, `middleware.ts`, `app/not-found.tsx`,
  `app/(auth)/{daftar,masuk,lupa-kata-laluan,tetapkan-kata-laluan}/page.tsx`,
  `app/(client)/dashboard/akaun/page.tsx`, `app/(awam)/page.tsx`,
  `app/(awam)/harga/page.tsx`, `app/(client)/buat/pakej/page.tsx`, `.env.local`
  (tempatan sahaja, tidak di-commit)
- **Migrasi DB:** `20260823113326_enum_dan_rujukan.sql`,
  `20260823113329_jadual_pesanan.sql`, `20260823113333_jadual_sokongan.sql`,
  `20260823113336_fungsi_trigger.sql`, `20260823113339_rls.sql`,
  `20260823113343_storage.sql`
- **Env baru:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
  `SUPABASE_SERVICE_ROLE_KEY` kini **digunakan** (sebelum ini kosong dalam
  `.env.example` sejak Fasa 0)
- **Diuji:** ⚠️ **`supabase start` (Docker) TIDAK DAPAT dijalankan dalam sandbox sesi
  ini** — dasar rangkaian sandbox menyekat capaian ke `production.cloudfront.docker.com`
  (CDN imej Docker Hub), disahkan melalui log ralat 403 berulang dan status proksi
  ejen. Sebagai gantian terbaik yang boleh dilakukan tanpa Docker: pasang PostgreSQL 16
  terus (bukan Docker) dalam sandbox, cipta stub minimum skema `auth`/`storage` +
  peranan (`anon`/`authenticated`/`service_role`) + grant asas meniru bootstrap
  Supabase sebenar, jalankan kesemua 6 migrasi + `seed.sql` terhadapnya — **semua
  berjaya tanpa ralat**. Ujian manual (`psql` + `SET ROLE` + `set_config
  request.jwt.claim.sub`) mengesahkan: `jana_slug` hasilkan `-2` bila tajuk sama;
  `hantar_rsvp` masuk rekod; `semak_had_atur_cara` tolak atur cara melebihi had pakej;
  `dapatkan_kad('contoh-kahwin')` pulang data, slug tidak wujud pulang kosong;
  `terbitkan_pesanan` set slug+status+tarikh tamat betul; **RLS**: pengguna lain nampak
  0 baris pesanan orang lain, pemilik nampak pesanan sendiri, INSERT bagi pihak orang
  lain ditolak. Semasa ujian ini, **jubang keselamatan sebenar ditemui**: dengan RLS
  row-level sahaja, client masih boleh `UPDATE pesanan SET status='dibayar'` pada
  pesanan sendiri — melanggar CLAUDE.md §3.5 & AC-8 secara langsung. Dibaiki dengan
  `REVOKE UPDATE` table-wide + `GRANT UPDATE` hanya pada lajur selamat untuk
  `authenticated`; diuji semula — client kini `permission denied` bila cuba tukar
  `status`, tapi masih boleh edit `tajuk_a` dsb. `pnpm lint` ✅ · `pnpm typecheck` ✅ ·
  `pnpm build` ✅ (32 laluan + middleware, guna `.env.local` kunci demo tempatan piawai
  Supabase) · `pnpm test` ✅ (ujian RLS automatik disahkan **langkau dengan betul** bila
  Supabase tempatan tiada — belum disahkan **jalan penuh** kerana itu) ·
  `grep SERVICE_ROLE .next/static` kosong ✅. **TIDAK dapat diuji dalam sandbox ini:**
  `supabase start`/`db reset` sebenar, log masuk/daftar/keluar sebenar dalam browser,
  ujian RLS automatik terhadap Supabase sebenar (bukan Postgres tulen simulasi).
- **Belum siap / TODO:** Pemilik projek WAJIB jalankan `supabase start` di komputer
  sendiri (dengan Docker) dan ikut langkah pengesahan dalam `PROGRESS.md` §Fasa 4
  sebelum fasa ini ditanda 100% siap — termasuk jalankan `pnpm test` semula untuk
  sahkan suite RLS automatik lulus **penuh** (bukan dilangkau), dan uji aliran
  daftar/masuk/keluar/reset kata laluan sebenar dalam browser.
- **Beza dari dokumen:** (1) `supabase db reset` disahkan guna Postgres tulen + stub,
  bukan stack Supabase penuh — sebab dijelaskan di atas (Docker disekat sandbox).
  (2) Kata laluan akaun demo (`kaddigital123`) di-hardcode dalam `seed.sql` walaupun
  `04-DATA-MODEL.md §6.5` sebut ".env.local sahaja" — keputusan & sebab dicatat penuh
  dalam `DEV HANDOFF DOCS/SOALAN.md` (S-002), tanda `// TODO(putus): S-002` dalam
  `seed.sql`.

## [2026-12-01 00:00] — Landing page statik "Guest's POV"
- **Fasa:** luar fasa
- **Buat apa:** Landing page HTML berdiri sendiri untuk produk Guest's POV (kod QR majlis,
  tetamu muat naik gambar + caption ke galeri online). CSS/JS inline, font Google Fonts,
  ilustrasi CSS/SVG inline. JS bina link `wa.me` ikut `data-pakej`.
- **Fail disentuh:** `landing/guests-pov/index.html`, `WORK-LOG.md`, `PROGRESS.md`,
  `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** Playwright Chromium pada 360/390/1280px, `scrollWidth == clientWidth` (tiada
  scroll mendatar), semakan visual screenshot, dan link WhatsApp terbentuk betul dengan nama pakej.
- **Belum siap / TODO:** nombor WhatsApp sebenar (`NOMBOR_WA`), sahkan harga, ganti testimoni placeholder.
- **Beza dari dokumen:** tiada (di luar skop app KadDigital, tidak menyentuh `app/` atau DB)

## [2026-12-01 01:00] — Guest's POV: kemas kini pakej harga
- **Fasa:** luar fasa
- **Buat apa:** Asas RM49→RM29 (300→200 gambar, 30 hari→2 minggu). Premium RM199: buang standee
  bercetak dan "slaid langsung", ganti dengan slaid skrin dewan (maks 50 gambar pilihan client).
  Buang semua sebutan kad jemputan digital (produk diasingkan dari KadDigital).
- **Fail disentuh:** `landing/guests-pov/index.html`, `WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** Playwright 360/390/1280px: tiada scroll mendatar; screenshot seksyen harga disemak.
- **Belum siap / TODO:** `NOMBOR_WA` sebenar, testimoni sebenar.
- **Beza dari dokumen:** tiada

## [2026-12-01 02:00] — Guest's POV: borang tempahan ke WhatsApp
- **Fasa:** luar fasa
- **Buat apa:** Seksyen `#tempah` dengan borang (pakej radio, butiran client & majlis), validasi
  client-side, mesej WhatsApp berformat dibina dan dibuka melalui `wa.me/601136898377`.
  `.js-pilih` pada kad harga pra-pilih pakej. `NOMBOR_WA` ditetapkan.
- **Fail disentuh:** `landing/guests-pov/index.html`, `WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** Playwright 390px: klik "Pilih Premium" → ringkasan RM199; hantar kosong → 6 medan
  ditanda ralat; isi penuh → tab baharu `https://wa.me/601136898377` dengan teks betul; tiada ralat JS;
  tiada scroll mendatar pada 360/1280px.
- **Belum siap / TODO:** tempahan tidak disimpan (statik, tiada backend); testimoni sebenar.
- **Beza dari dokumen:** tiada

## [2026-12-01 03:00] — Guest's POV: tema baharu, logo, ilustrasi & slot gambar AI
- **Fasa:** luar fasa
- **Buat apa:** Tulis semula CSS/markup landing dengan tema ceria (coral/plum/pastel), font
  Fredoka/Nunito/Caveat, logo SVG baharu (simbol `#logo-mark` + `logo.svg`), favicon inline.
  4 ilustrasi SVG inline (`#il-pelamin`, `#il-selfie`, `#il-kek`, `#il-keluarga`). Setiap slot
  `.ph` ada `<img src="gambar/<nama>.jpg" onerror="this.remove()">` di atas SVG supaya gambar AI
  boleh dimasukkan tanpa edit kod. Prompt AI dalam `gambar/PROMPT-GAMBAR.md`.
- **Fail disentuh:** `landing/guests-pov/index.html`, `landing/guests-pov/logo.svg`,
  `landing/guests-pov/gambar/PROMPT-GAMBAR.md`, `WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** Playwright: tiada scroll mendatar pada 360/390/1280px; borang (ralat 6 medan,
  ringkasan pakej, link wa.me/601136898377 dengan teks betul, tiada ralat JS); uji tukar gambar.
  JPG dummy dipapar (naturalWidth 400), slot tanpa fail kekal ilustrasi SVG.
- **Belum siap / TODO:** gambar AI sebenar (tiada alat jana imej dalam sesi), testimoni sebenar.
- **Beza dari dokumen:** tiada

## [2026-12-01 04:00] — Guest's POV: pautan sandaran WhatsApp + pratonton Artifact
- **Fasa:** luar fasa
- **Buat apa:** Selepas submit, papar `#tempah-siap` dengan pautan `#pautan-wa` (sandaran jika
  `window.open` disekat). Salinan pratonton (tanpa `window.open`) diterbitkan sebagai Artifact peribadi.
- **Fail disentuh:** `landing/guests-pov/index.html`, `WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** Playwright: ralat 6 medan, link wa.me/601136898377 terbuka, tiada ralat JS.
- **Belum siap / TODO:** gambar AI sebenar, testimoni sebenar, hosting sebenar (belum dipilih).
- **Beza dari dokumen:** tiada

## [2026-12-01 05:00] — Guest's POV: templat Blogger XML
- **Fasa:** luar fasa
- **Buat apa:** Skrip `jana-xml.py` menukar `index.html` kepada tema Blogger v2: CSS dalam
  `<b:skin>` CDATA, JS dalam CDATA, tag kosong ditutup, atribut boolean penuh, `&` dieskap,
  `b:section main` + `Blog1` tersembunyi, `b:css='false'`. Slot gambar dikawal objek `GAMBAR` (URL).
- **Fail disentuh:** `landing/guests-pov/blogger/jana-xml.py`, `landing/guests-pov/blogger/guests-pov-blogger.xml`,
  `landing/guests-pov/blogger/README.md`, `WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** `xmllint --noout` lulus. Salinan tanpa tag `b:` dirender Playwright: tiada scroll mendatar
  360/390/1280px, borang (6 ralat, ringkasan RM199, link wa.me/601136898377), tiada ralat JS.
- **Belum siap / TODO:** uji upload sebenar di Blogger (perlu akaun pemilik).
- **Beza dari dokumen:** tiada

## [2026-12-01 06:00] — Guest's POV: sistem operasi (admin, kad QR, upload tetamu, galeri)
- **Fasa:** luar fasa (Guest's POV G0–G5, lihat `guests-pov/PROGRESS.md`)
- **Buat apa:** App Next.js 15 + Supabase berasingan dalam `guests-pov/`. Admin (tempahan,
  hurai mesej WhatsApp, sahkan bayaran manual → slug/token/PIN scrypt), studio kad QR (6 tema SVG,
  eksport PNG di pelayar dengan fon terbenam), upload tetamu (signed upload URL, thumbnail pelayar,
  kuota dikunci `simpan_gambar` for update, rate-limit HMAC-IP), galeri PIN (kuki HMAC 7 hari),
  ZIP strim mod store (penulis sendiri), slaid Premium.
- **Fail disentuh:** `guests-pov/**` (baharu, 81 fail), `tsconfig.json`, `eslint.config.mjs`,
  `vitest.config.ts` (root: kecualikan `guests-pov/` & `landing/`), `WORK-LOG.md`, `PROGRESS.md`,
  `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** `guests-pov/supabase/migrations/20261201000001`–`…05` (projek Supabase BERASINGAN)
- **Env baru:** (guests-pov) `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
  `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_URL_APP`, `RAHSIA_APP`
- **Diuji:**
  - guests-pov: `lint`/`typecheck`/`build` lulus; `test` lulus (18 ujian unit)
  - Migrasi + 12 ujian RLS/kuota/had kadar pada Postgres 16 tulen + stub (`supabase/tests/jalan-ujian-sql.sh`)
  - Aliran penuh Playwright dengan Supabase palsu (`pnpm test:aliran`) lulus: log masuk, hurai WhatsApp,
    bayar → PIN, studio → PNG 1240×1753, upload 3 gambar, PIN salah/betul, slaid, ZIP `unzip -t`
    (saiz fail = asal), ZIP tanpa kuki 401, 360px tiada scroll mendatar, tiada ralat JS
  - QR 7 tema + PNG dinyahkod OpenCV → URL tepat
  - Rahsia tiada dalam `.next/static`
  - Root KadDigital: `lint`/`typecheck`/`test`/`build` masih lulus
- **Belum siap / TODO:** uji pada projek Supabase sebenar (Docker disekat sandbox); cron tamat tempoh;
  ToyyibPay; HEIC tiada thumbnail di Chrome (fail asal tetap disimpan).
- **Beza dari dokumen:**
  - Pelan menyebut status `dibayar`; dilaksana sebagai `baru → aktif` (dibayar_pada direkod) kerana bayaran manual terus mengaktifkan.
  - PNG dijana di pelayar, bukan `sharp` di server (fon Google tidak tersedia pada librsvg server); `sharp` dibuang.
  - Pakej `qrcode` ditambah (diluluskan pemilik).

## [2026-12-02 01:00] — Guest's POV: templat Blogger ASCII + struktur standard
- **Fasa:** luar fasa
- **Buat apa:** `jana-xml.py` kini menukar bukan-ASCII kepada rujukan aksara XML (markup), escape CSS
  (`b:skin`) dan `\uXXXX` (JS), dan gagal jika hasil masih bukan-ASCII. `<html>` guna atribut standard
  (`b:version='2' class='v2' b:responsive='true'`; buang `b:layoutsVersion='3'`, `b:defaultwidgetversion`,
  `b:css`), tambah `<b:include data='blog' name='all-head-content'/>`, widget `Blog1` tanpa `version`.
  Tambah `ujian-blogger-minimum.xml` untuk diagnosis.
- **Fail disentuh:** `landing/guests-pov/blogger/jana-xml.py`, `landing/guests-pov/blogger/guests-pov-blogger.xml`,
  `landing/guests-pov/blogger/ujian-blogger-minimum.xml`, `landing/guests-pov/blogger/README.md`, `WORK-LOG.md`,
  `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** `xmllint --noout` lulus (kedua-dua fail); `file` → "ASCII text", 0 aksara bukan-ASCII; render
  Playwright (tag `b:` dibuang): tiada scroll mendatar 360/390/1280px, emoji/simbol dipapar, borang →
  `wa.me/601136898377` dengan teks betul (em-dash dinyahkod), tiada ralat JS.
- **Belum siap / TODO:** pengesahan upload sebenar di Blogger oleh pemilik (tidak boleh dari sandbox).
- **Beza dari dokumen:** tiada

## [2026-12-02 02:00] — Guest's POV: ubah salinan landing page + jana semula XML
- **Fasa:** luar fasa
- **Buat apa:**
  - H1 → "Digital photobook by guest" (highlight pada "photobook"); tambah `.lead.tagline` (Caveat)
    "Gambar adalah cerita. Cerita dari tetamu juga ada kenangan indah."
  - H2 Ciri → "POV tetamu, kenangan anda."
  - FAQ baharu (pertama): jurugambar vs Guest's POV
  - `<title>` dikemas kini
  - Jana semula `guests-pov-blogger.xml`
- **Fail disentuh:** `landing/guests-pov/index.html`, `landing/guests-pov/blogger/guests-pov-blogger.xml`,
  `WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** `xmllint` lulus, fail ASCII tulen; render Playwright 360/390/1280px tiada scroll mendatar;
  borang → `wa.me/601136898377`, tiada ralat JS; semakan visual hero.
- **Belum siap / TODO:** deploy sistem `guests-pov/` (token Supabase/Vercel ditangguhkan oleh pemilik).
- **Beza dari dokumen:** tiada

## [2026-12-02 03:00] — Guest's POV: perkemas salinan (hook) + jana semula XML
- **Fasa:** luar fasa
- **Buat apa:** Eyebrow, H1 (highlight "by guest"), tagline, lead hook, H2 + lead Ciri, dan jawapan FAQ
  jurugambar ditulis semula. Lead tidak menyebut video (Premium sahaja).
- **Fail disentuh:** `landing/guests-pov/index.html`, `landing/guests-pov/blogger/guests-pov-blogger.xml`,
  `WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** `xmllint` lulus, fail ASCII; render 360/390/1280px tiada scroll mendatar; borang
  `wa.me/601136898377`, tiada ralat JS; semakan visual hero.
- **Belum siap / TODO:** tiada (deploy sistem ditangguhkan pemilik)
- **Beza dari dokumen:** tiada

## [2026-12-02 04:00] — Guest's POV: hook "Psst…" + konsistensi bahasa
- **Fasa:** luar fasa
- **Buat apa:** H2 + lead bahagian `.problem` ditulis semula (hook "Psst…", frasa akhir `nowrap` supaya
  emoji tidak tinggal sendirian); 5 frasa diseragamkan kepada BM santai. XML dijana semula.
- **Fail disentuh:** `landing/guests-pov/index.html`, `landing/guests-pov/blogger/guests-pov-blogger.xml`,
  `WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** `xmllint` lulus, fail ASCII; render 360/390/1280px tiada scroll mendatar; semakan visual tajuk;
  borang `wa.me/601136898377`, tiada ralat JS; `grep` frasa lama = 0.
- **Belum siap / TODO:** tiada
- **Beza dari dokumen:** tiada

## [2026-12-02 05:00] — Guest's POV: projek Supabase production + ketatkan kebenaran
- **Fasa:** luar fasa (Guest's POV deploy)
- **Buat apa:**
  - Projek `hochauwnexmsgwdeefpv` (ap-southeast-1) dicipta melalui Management API.
  - Migrasi 0001–0005 + seed dijalankan; Auth `disable_signup=true`.
  - Ditemui: default privileges Supabase memberi EXECUTE `simpan_gambar`/`semak_had_kadar` serta semua
    privilege jadual kepada anon/authenticated (`revoke from public` tidak membatalkannya). Migrasi 0006
    membuang & memberi semula secara minimum.
  - Stub ujian kini meniru default privileges Supabase; ujian 4b ditambah.
- **Fail disentuh:** `guests-pov/supabase/migrations/20261202000006_ketatkan_kebenaran.sql`,
  `guests-pov/supabase/tests/stub-supabase.sql`, `guests-pov/supabase/tests/ujian-rls.sql`,
  `guests-pov/docs/DATA-MODEL.md`, `WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** `20261202000006_ketatkan_kebenaran.sql` (dijalankan di production)
- **Env baru:** tiada (kunci Supabase akan diset di Vercel, bukan dalam repo)
- **Diuji:**
  - Production (tukar peranan dalam SQL): anon→simpan_gambar ditolak, authenticated→semak_had_kadar ditolak,
    anon→pesanan ditolak, anon→pakej 3, bukan-admin→pesanan 0, service_role→simpan_gambar slug salah
    = UPLOAD_DITUTUP. RLS aktif pada 5 jadual, bucket `gambar-majlis` peribadi 100MB.
  - Tempatan: `jalan-ujian-sql.sh` 13 semakan lulus.
- **Belum siap / TODO:** deploy Vercel (perlu token), `site_url` Auth selepas URL Vercel diketahui, akaun admin.
- **Beza dari dokumen:** tiada (DATA-MODEL.md dikemas kini dalam commit sama)

## [2026-12-02 06:00] — Guest's POV: prompt pack + dokumen & log berasingan
- **Fasa:** luar fasa
- **Buat apa:** Prompt pack LearnAI disesuaikan (`guests-pov/PROMPT-PACK.md`). Tambah `guests-pov/CLAUDE.md`
  (mula sesi baca PROGRESS + 5 entri WORK-LOG sahaja), `guests-pov/WORK-LOG.md`, `docs/PRD.md`,
  `docs/ACCEPTANCE-CRITERIA.md` (tanda [T]/[P]), `docs/BUILD-PHASES.md` (G0–G9). Log Guest's POV seterusnya
  dalam `guests-pov/WORK-LOG.md`; CHANGELOG-AUTO root kekal untuk entri teknikal.
- **Fail disentuh:** `guests-pov/CLAUDE.md`, `guests-pov/WORK-LOG.md`, `guests-pov/PROMPT-PACK.md`,
  `guests-pov/PROGRESS.md`, `guests-pov/README.md`, `guests-pov/docs/{PRD,ACCEPTANCE-CRITERIA,BUILD-PHASES}.md`,
  `WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** dokumen sahaja (tiada perubahan kod)
- **Belum siap / TODO:** G6 deploy Vercel
- **Beza dari dokumen:** tiada

## [2026-12-02 07:00] — Guest's POV: G6 deploy Vercel
- **Fasa:** luar fasa (Guest's POV G6)
- **Buat apa:**
  - Projek Vercel `prj_vUujXSyuA4vwGP7pRuxKzG1PsDrj` (team `recastarts-2814`, Hobby).
  - Env production: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
    (sensitive), RAHSIA_APP (sensitive, rawak), NEXT_PUBLIC_URL_APP.
  - Deploy dengan Vercel CLI 65.17.0 (39.x ditolak API: perlu ≥ 47.2.2).
  - Supabase Auth `site_url`/`uri_allow_list` = https://guests-pov.vercel.app.
- **Fail disentuh:** `guests-pov/CLAUDE.md`, `guests-pov/PROGRESS.md`, `guests-pov/WORK-LOG.md`,
  `guests-pov/docs/ACCEPTANCE-CRITERIA.md`, `guests-pov/docs/BUILD-PHASES.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** (Vercel) seperti di atas, tidak dalam repo
- **Diuji:** curl production: /admin/masuk 200; /admin 307 → /admin/masuk; /u, /kad, /g token salah → 404
  (kueri DB sebenar berjaya); ssoProtection `all_except_custom_domains` tidak menyekat domain production;
  `git grep` tiada JWT/token dalam repo.
- **Belum siap / TODO:** G7 akaun admin + ujian [P]; 2FA Vercel disyorkan.
- **Beza dari dokumen:** tiada

## [2026-12-02 08:00] — Guest's POV: caption setiap gambar
- **Fasa:** luar fasa (Guest's POV G7 maklum balas)
- **Buat apa:**
  - `UploadTetamu` + komponen baharu `KadPilihan` (caption per fail, nama sekali).
  - `skemaSahUpload.fail[].caption`; route hantar caption per item.
  - Migrasi 0007 `create or replace simpan_gambar`: `coalesce(item.caption, p_caption)`, GRANT eksplisit.
  - Palsu + aliran e2e dikemas kini; salinan landing page + XML.
- **Fail disentuh:** `guests-pov/komponen/tetamu/{UploadTetamu,KadPilihan}.tsx`, `guests-pov/lib/skema/upload.ts`,
  `guests-pov/app/api/upload/sah/route.ts`, `guests-pov/supabase/migrations/20261202000007_caption_setiap_gambar.sql`,
  `guests-pov/supabase/tests/ujian-rls.sql`, `guests-pov/e2e/{supabase-palsu,jalan-aliran}.mjs`, `guests-pov/docs/DATA-MODEL.md`,
  `guests-pov/WORK-LOG.md`, `landing/guests-pov/index.html`, `landing/guests-pov/blogger/guests-pov-blogger.xml`
- **Migrasi DB:** `20261202000007_caption_setiap_gambar.sql` (dijalankan di production)
- **Env baru:** tiada
- **Diuji:**
  - lint/typecheck lulus; `pnpm test` 18 lulus; `jalan-ujian-sql.sh` (7b caption per fail + fallback lalai)
  - `pnpm test:aliran` semua lulus (2 ucapan, 1 tanpa caption)
  - Production: has_function_privilege anon/authenticated = false; deploy READY; `/u/<slug>` papar borang baharu
- **Belum siap / TODO:** pemilik uji semula dari telefon
- **Beza dari dokumen:** tiada

## [2026-12-02 09:00] — Guest's POV: studio kad customer, corak QR, tempoh simpan selepas upload
- **Fasa:** luar fasa (Guest's POV G7 maklum balas)
- **Buat apa:**
  - `komponen/kad/StudioKad.tsx` dikongsi (mod admin/customer); API `POST /api/kad/simpan` (token galeri,
    Zod, had kadar, tema dipaksa ringkas jika pakej tiada `kad_tema`).
  - `laluanQr(url, gaya)` + `gayaQr` (bucu-lembut).
  - Migrasi 0008 `pesanan.gaya_qr`.
  - Butang muat turun seragam; SVG admin sahaja.
  - `kiraTarikhPesanan`: `simpan_hingga = tutup upload + tempoh`; data production dikemas kini.
  - FAQ landing + PRD.
- **Fail disentuh:**
  - `guests-pov/komponen/kad/{StudioKad,ButangMuatTurun}.tsx` (StudioKad dipindah dari `komponen/admin/`)
  - `guests-pov/app/api/kad/simpan/route.ts`, `guests-pov/app/kad/[token]/page.tsx`,
    `guests-pov/app/admin/(dalam)/tempahan/[id]/kad/page.tsx`
  - `guests-pov/lib/kad/{bina,bina.test}.ts`, `guests-pov/lib/skema/pesanan.ts`, `guests-pov/lib/jenis.ts`,
    `guests-pov/lib/util/{tarikh,util.test}.ts`
  - `guests-pov/supabase/migrations/20261202000008_gaya_qr.sql`, `guests-pov/e2e/*`,
    `guests-pov/docs/{DATA-MODEL,PRD}.md`, `guests-pov/WORK-LOG.md`
  - `landing/guests-pov/index.html` + XML
- **Migrasi DB:** `20261202000008_gaya_qr.sql` (production) + kemas kini data `simpan_hingga` pesanan aktif
- **Env baru:** tiada
- **Diuji:**
  - lint/typecheck; `pnpm test` 19 lulus; OpenCV 14/14; `pnpm test:aliran` semua lulus
  - Production: `/kad/<token>` papar studio + "Poster berdiri (A4)", tiada SVG; `/api/kad/simpan` {} → 400
- **Belum siap / TODO:** tiada
- **Beza dari dokumen:** tempoh simpanan kini dari tutup upload (PRD + FAQ dikemas kini dalam commit sama)

## [2026-12-02 10:00] — Guest's POV: privasi galeri (izin admin + log), kunci, padam
- **Fasa:** luar fasa (Guest's POV G7 maklum balas)
- **Buat apa:**
  - Migrasi 0009: `pesanan.benarkan_sokongan`, jadual `log_akses_galeri` (RLS admin, GRANT eksplisit).
  - Kuki galeri berjenis `c`/`a` (HMAC termasuk jenis), kuki admin 1 jam & ditolak jika izin ditarik.
  - API baharu: `/api/galeri/{sokongan,keluar,padam}`; `/api/admin/galeri/[id]` semak izin + insert log.
  - `PanelPrivasi` (suis optimistik, log, kunci, banner mod bantuan); butang padam dalam `GridGaleri`.
  - Admin butiran papar status izin. FAQ + XML.
- **Fail disentuh:**
  - `guests-pov/supabase/migrations/20261202000009_privasi_galeri.sql`
  - `guests-pov/lib/{galeri,jenis}.ts`, `guests-pov/lib/util/{keselamatan,util.test}.ts`, `guests-pov/lib/skema/galeri.ts`
  - `guests-pov/app/api/galeri/{sokongan,keluar,padam,kemas,zip}/route.ts`, `guests-pov/app/api/admin/galeri/[id]/route.ts`
  - `guests-pov/app/g/[token]/page.tsx`, `guests-pov/app/s/[token]/page.tsx`, `guests-pov/app/admin/(dalam)/tempahan/[id]/page.tsx`
  - `guests-pov/komponen/galeri/{PanelPrivasi,GridGaleri}.tsx`
  - `guests-pov/e2e/*`, `guests-pov/supabase/tests/ujian-rls.sql`
  - `guests-pov/docs/{DATA-MODEL,PRD,ACCEPTANCE-CRITERIA}.md`, `guests-pov/WORK-LOG.md`
  - `landing/guests-pov/index.html` + XML
- **Migrasi DB:** `20261202000009_privasi_galeri.sql` (production)
- **Env baru:** tiada
- **Diuji:**
  - unit 19 lulus (kuki jenis, tukar jenis tanpa tandatangan ditolak)
  - SQL 11b (anon ditolak, bukan-admin RLS ditolak, admin insert)
  - `pnpm test:aliran` 19 langkah lulus
  - Production: anon→log_akses_galeri ditolak; padam tanpa kuki 401; sokongan tanpa kuki 403; `/g` minta PIN
- **Belum siap / TODO:** uji [P] dari telefon pemilik
- **Beza dari dokumen:** tiada (PRD/DATA-MODEL/AC dikemas kini dalam commit sama)

## [2026-12-02 11:00] — Guest's POV: video motion penerangan 9:16
- **Fasa:** luar fasa
- **Buat apa:**
  - `explainer.html` dengan `render(t)` deterministik (6 babak); `jana-video.mjs` merender 900 bingkai
    (Playwright, JPEG) dan menyusun dengan ffmpeg (libx264 CRF21 yuv420p faststart + AAC 160k).
  - `jana-muzik.py` (numpy): pop 100 BPM C–G–Am–F, arpeggio/pad/bass/kick/hi-hat, fade.
  - Simbol SVG disuntik daripada `landing/guests-pov/index.html`.
- **Fail disentuh:** `landing/guests-pov/video/{explainer.html,jana-video.mjs,jana-muzik.py,README.md,.gitignore,guests-pov-explainer-9x16.mp4}`,
  `guests-pov/WORK-LOG.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** ffprobe 1080×1920 h264 30fps 30.000s + aac 44.1k; volumedetect mean −16.1dB max −1.9dB;
  bingkai diekstrak dari MP4 disemak visual; tiada ralat JS semasa render.
- **Belum siap / TODO:** tiada
- **Beza dari dokumen:** tiada

## [2026-12-04 01:00] — Guest's POV: 4 pakej baharu, kuota video, copywriting landing
- **Fasa:** luar fasa
- **Buat apa:**
  - Migrasi 0010:
    - `pakej.had_video`, kod mini/asas/popular/premium, upsert harga, padam `standard`
    - bucket 40MB
    - `simpan_gambar` kuota imej/video berasingan + `KUOTA_VIDEO_PENUH`, GRANT eksplisit
  - App: `bakiMedia()`, route mula semak per jenis, UI baki, parser 4 pakej, `MAKS_BAIT_VIDEO` 40MB.
  - Landing:
    - harga 4 kad (2/4 lajur), borang 4 pakej
    - hook/CTA baharu, FAQ video; buang slaid/fail cetak
    - XML
  - Video: babak harga + cip video; MP4 dijana semula.
- **Fail disentuh:**
  - `guests-pov/supabase/{migrations/20261204000010_pakej_baharu.sql,seed.sql,tests/ujian-rls.sql}`
  - `guests-pov/lib/{jenis,data}.ts`, `guests-pov/lib/skema/{pesanan,upload}.ts`, `guests-pov/lib/util/{whatsapp,util.test}.ts`
  - `guests-pov/app/api/upload/{mula,sah}/route.ts`, `guests-pov/app/u/[slug]/page.tsx`
  - `guests-pov/komponen/{tetamu/UploadTetamu,admin/BorangTempahan}.tsx`
  - `guests-pov/e2e/*`, `guests-pov/docs/{PRD,DATA-MODEL}.md`, `guests-pov/WORK-LOG.md`
  - `landing/guests-pov/{index.html,blogger/guests-pov-blogger.xml,video/*}`
- **Migrasi DB:** `20261204000010_pakej_baharu.sql` (production)
- **Env baru:** tiada
- **Diuji:**
  - `pnpm typecheck/lint` lulus; `pnpm test` 20 lulus
  - `jalan-ujian-sql.sh` (8b kuota video) lulus; `pnpm test:aliran` semua lulus
  - Landing: Playwright borang Popular (RM69) → wa.me, 360/1280 tiada scroll mendatar, `grep` slaid/RM199/fail cetak = 0, xmllint ASCII
  - Video: ffprobe 1080×1920 30s
  - Production: pakej 4 baris; EXECUTE simpan_gambar hanya service_role; bucket 41943040; `/admin/masuk` 200
- **Belum siap / TODO:** tiada
- **Beza dari dokumen:** PRD/DATA-MODEL dikemas kini dalam commit sama

## [2026-12-04 23:34] — Prompt gambar AI behind the scene (Guest's POV)
- **Fasa:** luar fasa
- **Buat apa:** Tambah seksyen "Behind the scene" dengan 8 prompt AI (momen di luar kamera jurugambar), panduan gaya dan idea caption pemasaran.
- **Fail disentuh:** `landing/guests-pov/gambar/PROMPT-GAMBAR.md`, `guests-pov/WORK-LOG.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** paparan markdown (blok kod & senarai) sahaja; tiada perubahan kod
- **Belum siap / TODO:** slot `bts-*` belum dipaparkan di landing page (pilihan pemilik)
- **Beza dari dokumen:** tiada

## [2026-12-04 23:45] — Prompt gambar AI geng reunion (Guest's POV)
- **Fasa:** luar fasa
- **Buat apa:** Tambah prompt ke-9 (geng reunion 5–10 orang, posing random) dan satu idea caption.
- **Fail disentuh:** `landing/guests-pov/gambar/PROMPT-GAMBAR.md`, `guests-pov/WORK-LOG.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** paparan markdown sahaja; tiada perubahan kod
- **Belum siap / TODO:** tiada
- **Beza dari dokumen:** tiada

## [2026-12-04 23:56] — Landing tema Clay/Bone/Acid + gambar sebenar + video harga termurah (Guest's POV)
- **Fasa:** luar fasa
- **Buat apa:** Token warna landing ditukar (Clay Red/Bone White/Acid Green), 6 foto dipasang + seksyen "Behind the scene", jana-xml.py membenam gambar sebagai data URI JPEG 760px q66, babak harga video tinggal RM10 sahaja.
- **Fail disentuh:** `landing/guests-pov/index.html`, `landing/guests-pov/logo.svg`, `landing/guests-pov/gambar/*.jpg` (6 baharu), `landing/guests-pov/gambar/PROMPT-GAMBAR.md`, `landing/guests-pov/blogger/{jana-xml.py,README.md,guests-pov-blogger.xml}`, `landing/guests-pov/video/{explainer.html,README.md,guests-pov-explainer-9x16.mp4}`, `guests-pov/WORK-LOG.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada (video dijana dengan `PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium`)
- **Diuji:** Playwright 360/1280 scrollWidth = viewport, 0 ralat JS, gambar dimuat; tiruan Blogger 9/9 slot data URI; xmllint OK; ffprobe 1080×1920 30s
- **Belum siap / TODO:** XML ±670KB; jika Blogger tolak saiz, kecilkan gambar. Video masih palet lama (logo sahaja warna baharu).
- **Beza dari dokumen:** tiada

## [2026-12-05 00:20] — Video penerangan: suara ElevenLabs disegerakkan (Guest's POV)
- **Fasa:** luar fasa
- **Buat apa:** Peta masa (sauh suara→animasi) dalam jana-video.mjs supaya babak ikut ayat; campuran audio loudnorm suara + muzik sidechain-duck + alimiter; susunan & masa cip kelebihan ikut skrip.
- **Fail disentuh:** `landing/guests-pov/video/{jana-video.mjs,explainer.html,README.md,suara-elevenlabs.mp3,guests-pov-explainer-9x16.mp4}`, `guests-pov/WORK-LOG.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** contact sheet 13 bingkai pada mula ayat (silencedetect d=0.12); ffprobe 30.0s 1080×1920; volumedetect mean −16.4dB / max −1.3dB
- **Belum siap / TODO:** video masih palet warna lama (pilihan pemilik)
- **Beza dari dokumen:** tiada

## [2026-12-05 00:24] — Video penerangan: tema Clay/Bone/Acid + foto sebenar (Guest's POV)
- **Fasa:** luar fasa
- **Buat apa:** Token warna explainer.html ditukar ke palet landing; penanda FOTO:nama dalam explainer.html diganti data URI dari ../gambar/*.jpg oleh jana-video.mjs; polaroid kek diganti walkway.
- **Fail disentuh:** `landing/guests-pov/video/{explainer.html,jana-video.mjs,guests-pov-explainer-9x16.mp4}`, `guests-pov/WORK-LOG.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** contact sheet 8 bingkai (2.5–28.5s); volumedetect max −1.3dB; MP4 5.2MB
- **Belum siap / TODO:** tiada
- **Beza dari dokumen:** tiada

## [2026-12-05 00:59] — Video penerangan: buang nombor telefon (Guest's POV)
- **Fasa:** luar fasa
- **Buat apa:** Buang elemen F-no (nombor WhatsApp) dan animasinya dari babak CTA; F-tag dinaikkan ke 1300px.
- **Fail disentuh:** `landing/guests-pov/video/{explainer.html,README.md,guests-pov-explainer-9x16.mp4}`, `guests-pov/WORK-LOG.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** bingkai 28.5s; grep 3689 = 0; ffprobe 30.0s
- **Belum siap / TODO:** tiada
- **Beza dari dokumen:** tiada

## [2026-12-05 13:45] — Guest's POV: invois & halaman bayaran (bank / DuitNow QR + pemasa + resit)
- **Fasa:** luar fasa (G7, Guest's POV)
- **Buat apa:** Jadual `tetapan_bayaran` (satu baris) + halaman admin `/admin/tetapan`; templat invois WhatsApp `binaMesejInvois`; halaman customer `/bayar/[token]` (Online Banking + Salin, DuitNow QR dengan pemasa & signed URL pendek, upload resit dua langkah). Status bayaran kekal ditukar admin sahaja.
- **Fail disentuh:** `guests-pov/supabase/migrations/20261205000011_bayaran.sql`, `guests-pov/app/admin/tindakan{,-bayaran}.ts`, `guests-pov/app/admin/(dalam)/{layout,page,tetapan/page,tempahan/[id]/page}.tsx`, `guests-pov/app/bayar/[token]/page.tsx`, `guests-pov/app/api/bayar/{qr,mula,sah}/route.ts`, `guests-pov/komponen/bayar/{PilihanBayar,PemasaQr,UploadResit}.tsx`, `guests-pov/komponen/admin/{KotakInvois,BorangTetapanBayaran}.tsx`, `guests-pov/lib/{bayar,data,jenis}.ts`, `guests-pov/lib/skema/bayar.ts`, `guests-pov/lib/util/{whatsapp,persekitaran,util.test}.ts`, `guests-pov/next.config.ts`, `guests-pov/e2e/{jalan-aliran,supabase-palsu}.mjs`, `guests-pov/supabase/tests/ujian-rls.sql`, `guests-pov/docs/{DATA-MODEL,PRD,ACCEPTANCE-CRITERIA}.md`, `guests-pov/{WORK-LOG,PROGRESS}.md`
- **Migrasi DB:** `20261205000011_bayaran.sql` (jadual `tetapan_bayaran` + RLS/GRANT eksplisit; `pesanan.token_bayar/resit_laluan/resit_dihantar_pada/kaedah_dipilih`; bucket peribadi `bayaran` 5MB + polisi admin). Dijalankan di production.
- **Env baru:** tiada (`serverActions.bodySizeLimit` 3mb dalam next.config untuk upload QR)
- **Diuji:** lint/typecheck/24 unit/build lulus; `jalan-ujian-sql.sh` (anon ditolak, bukan admin 0 baris, satu baris sahaja, check kaedah); `pnpm test:aliran` lulus termasuk tetapan → invois → bayar (Salin, pemasa 5:00→tamat→jana semula) → resit → admin sahkan → "Bayaran telah disahkan"; 360px tiada scroll mendatar. Production: tiada pesanan tanpa token, anon tiada SELECT, `/bayar/<salah>` 404.
- **Dokumen dikemas kini:** `guests-pov/docs/DATA-MODEL.md`, `guests-pov/docs/PRD.md`, `guests-pov/docs/ACCEPTANCE-CRITERIA.md`
- **Belum siap / TODO:** pemilik isi akaun bank & upload QR DuitNow di production; uji bayaran sebenar.
- **Beza dari dokumen:** pemasa QR hanya pada paparan (QR DuitNow statik tidak dibatalkan di bank) — dipersetujui pemilik.

## [2026-12-05 14:10] — Guest's POV: banner & tapisan "Resit perlu disemak" + pratonton resit
- **Fasa:** luar fasa (G7, Guest's POV)
- **Buat apa:** `/admin` kira pesanan `status=baru` dengan `resit_laluan` tidak null → banner + tab `?status=resit` (susun `resit_dihantar_pada` desc). `KotakInvois` papar pratonton imej resit (signed URL 1 jam); PDF dibuka dalam tab baharu.
- **Fail disentuh:** `guests-pov/app/admin/(dalam)/page.tsx`, `guests-pov/komponen/admin/KotakInvois.tsx`, `guests-pov/e2e/{jalan-aliran,supabase-palsu}.mjs`, `guests-pov/{WORK-LOG,PROGRESS}.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** lint/typecheck/24 unit/build lulus; `pnpm test:aliran` lulus (banner, tapisan 1 tempahan, pratonton resit dimuat, banner hilang selepas dibayar); deploy Vercel, `/admin` 307.
- **Belum siap / TODO:** tiada
- **Beza dari dokumen:** tiada

## [2026-12-05 14:40] — Guest's POV: invois hitam putih (INV-YYYY-NNNN) bila disahkan dibayar
- **Fasa:** luar fasa (G7, Guest's POV)
- **Buat apa:** Pencetus `beri_no_invois` memberi `pesanan.no_invois` berturutan setiap tahun (jadual `kiraan_invois`) bila dibayar, dan mengunci nilai itu. Halaman `/invois/[token]` (token bayar) A4 hitam putih + `window.print()`. Link invois dalam `binaMesejHantar`, `/bayar` (status dibayar) dan admin. Medan kepala invois dalam `tetapan_bayaran` + borang admin.
- **Fail disentuh:** `guests-pov/supabase/migrations/20261205000012_invois.sql`, `guests-pov/app/invois/[token]/page.tsx`, `guests-pov/komponen/invois/ButangCetak.tsx`, `guests-pov/komponen/admin/BorangTetapanBayaran.tsx`, `guests-pov/app/admin/tindakan.ts`, `guests-pov/app/admin/(dalam)/tempahan/[id]/page.tsx`, `guests-pov/app/bayar/[token]/page.tsx`, `guests-pov/lib/{jenis.ts,skema/bayar.ts,util/whatsapp.ts,util/persekitaran.ts,util/util.test.ts}`, `guests-pov/e2e/{jalan-aliran,supabase-palsu}.mjs`, `guests-pov/supabase/tests/ujian-rls.sql`, `guests-pov/docs/{DATA-MODEL,PRD,ACCEPTANCE-CRITERIA}.md`, `guests-pov/{WORK-LOG,PROGRESS}.md`
- **Migrasi DB:** `20261205000012_invois.sql` (pesanan.no_invois/invois_pada, kiraan_invois tanpa GRANT anon/authenticated, pencetus security definer, isi pesanan lama, medan perniagaan tetapan_bayaran). **Belum dijalankan di production** (disekat semakan auto mode; menunggu izin pemilik).
- **Env baru:** tiada
- **Diuji:** lint/typecheck/24 unit/build lulus; SQL: INV-2026-0001 → 0002, cubaan tukar kekal, kiraan_invois ditolak x2; `pnpm test:aliran` lulus (invois 404 sebelum bayar, kandungan, RM 69.00, link WhatsApp, 390px, cetak).
- **Dokumen dikemas kini:** `guests-pov/docs/DATA-MODEL.md`, `guests-pov/docs/PRD.md`, `guests-pov/docs/ACCEPTANCE-CRITERIA.md`
- **Belum siap / TODO:** jalankan migrasi 0012 di production + deploy Vercel.
- **Beza dari dokumen:** tiada

## [2026-12-05 17:30] — Guest's POV: video konten 10s "jurugambar 1 sudut" (9:16)
- **Fasa:** luar fasa (pemasaran Guest's POV)
- **Buat apa:** Animasi HTML deterministik (`render(t)`) atas gambar rujukan pemilik: kamera keyframe (zum/pan, clamp tepi) ke jurugambar dan 3 skrin telefon, kemudian babak photobook (polaroid terbang, halaman flip 3D, logo, CTA). Playwright 300 bingkai → ffmpeg. Suara ElevenLabs dipotong dua (`atrim` + `adelay`) supaya jenama selari dengan logo; muzik sintesis numpy + sidechain.
- **Fail disentuh:** `landing/guests-pov/video/konten-sudut/{sudut.html,jana.mjs,muzik-lembut.py,README.md,rujukan.jpg,suara*.mp3,guests-pov-sudut-9x16.mp4}`, `guests-pov/WORK-LOG.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada (hos `elevenlabsusercontent.com` ditambah pada persekitaran cloud untuk muat turun MP3)
- **Diuji:** ffprobe 1080×1920/30fps/10.0s/AAC, 5.4MB; volumedetect puncak −1.5dB; contact sheet 9 bingkai pratonton + 6 bingkai MP4 akhir; tiada ralat JS.
- **Belum siap / TODO:** tiada (versi klip AI sebenar boleh dibuat jika pelan ElevenLabs dinaik taraf)
- **Beza dari dokumen:** tiada

## [2026-12-05 18:00] — Guest's POV: video konten 17s "hack last minit" (9:16)
- **Fasa:** luar fasa (pemasaran Guest's POV)
- **Buat apa:** Animasi HTML deterministik `render(t)` (kalendar H-2, chat WhatsApp, psst, logo, kad QR + telefon scan, galeri terisi, pelekat CTA), masa babak diikat pada masa perkataan suara ElevenLabs (+0.2s). Playwright 510 bingkai → ffmpeg; suara `adelay` + muzik `jana-muzik.py` dengan sidechain.
- **Fail disentuh:** `landing/guests-pov/video/konten-last-minit/{last-minit.html,jana.mjs,README.md,suara.mp3,suara-take1.mp3,guests-pov-last-minit-9x16.mp4}`, `guests-pov/WORK-LOG.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** ffprobe 1080×1920/30fps/17.0s/AAC, 2.8MB; volumedetect puncak −1.3dB; contact sheet pratonton + MP4 akhir; tiada ralat JS.
- **Belum siap / TODO:** tiada
- **Beza dari dokumen:** tiada (pelan asal ±15s; jadi 17s supaya suara penuh muat)

## [2026-12-06 11:20] — Guest's POV: leads dari landing page + lawatan ikut sumber/akaun
- **Fasa:** luar fasa (G7+, Guest's POV)
- **Buat apa:** Jadual `lead` + `lawatan_harian` + RPC `tambah_lawatan`. `POST /api/lead` & `/api/lawatan` (text/plain sendBeacon, semak Origin `ASAL_LANDING`, Zod, had kadar, perangkap bot). Landing: sumber dari `?dari=`/`utm_source`/referrer (sessionStorage), beacon lawatan sekali sesi, beacon lead semasa hantar borang, nota PDPA. Admin `/admin/leads` (ringkasan sumber 7/30 hari, pautan per akaun, kad lead, follow up WhatsApp `binaMesejSusulan`, status/nota, padam), banner di `/admin`, `/admin/tempahan/baru?lead=` isi borang & tanda `jadi_tempahan`.
- **Fail disentuh:** `guests-pov/supabase/migrations/20261206000013_leads.sql`, `guests-pov/app/api/{lead,lawatan}/route.ts`, `guests-pov/app/admin/tindakan-lead.ts`, `guests-pov/app/admin/tindakan.ts`, `guests-pov/app/admin/(dalam)/{layout.tsx,page.tsx,leads/page.tsx,tempahan/baru/page.tsx}`, `guests-pov/komponen/admin/{KadLead,JadualSumber,PautanSumber,ButangSahkan,BorangTempahan}.tsx`, `guests-pov/lib/{lead.ts,lead.test.ts,jenis.ts,skema/lead.ts,util/sumber.ts,util/landing.ts,util/tarikh.ts,util/whatsapp.ts,util/persekitaran.ts}`, `guests-pov/e2e/{jalan-aliran,supabase-palsu}.mjs`, `guests-pov/supabase/tests/ujian-rls.sql`, `guests-pov/.env.example`, `guests-pov/docs/{DATA-MODEL,PRD,ACCEPTANCE-CRITERIA}.md`, `landing/guests-pov/index.html`, `landing/guests-pov/blogger/{guests-pov-blogger.xml,README.md}`, `guests-pov/WORK-LOG.md`
- **Migrasi DB:** `20261206000013_leads.sql` (belum dijalankan di production)
- **Env baru:** `ASAL_LANDING` (URL blog landing; dipisah koma)
- **Diuji:** lint/typecheck/32 unit/build lulus; SQL 18–20 (anon ditolak x3, bukan admin 0, admin baca/ubah, insert & RPC ditolak, kekangan); `pnpm test:aliran` lulus termasuk landing sebenar di port 3200.
- **Dokumen dikemas kini:** `guests-pov/docs/DATA-MODEL.md`, `guests-pov/docs/PRD.md`, `guests-pov/docs/ACCEPTANCE-CRITERIA.md`
- **Belum siap / TODO:** production: URL blog untuk `ASAL_LANDING`; migrasi 0013 (+0012 kerana deploy membawa kod invois) dan deploy menunggu keputusan pemilik; pemilik upload XML baharu ke Blogger.
- **Beza dari dokumen:** tiada

## [2026-12-06 11:45] — Guest's POV: leads ke production (tanpa invois)
- **Fasa:** luar fasa (G7+, Guest's POV)
- **Buat apa:** Migrasi 0013 dijalankan melalui Management API. Env Vercel `ASAL_LANDING=https://guestspov.blogspot.com` (production+preview). Deploy dari worktree sementara = HEAD tolak `git revert` commit invois db8be40 (konflik hanya pada fail dokumen/ujian, diambil versi HEAD), supaya kod invois (perlukan migrasi 0012) tidak dinaikkan.
- **Fail disentuh:** `guests-pov/WORK-LOG.md`, `guests-pov/PROGRESS.md`, `DEV HANDOFF DOCS/CHANGELOG-AUTO.md`
- **Migrasi DB:** `20261206000013_leads.sql` (production ✅); 0012 masih belum
- **Env baru:** `ASAL_LANDING` (production)
- **Diuji:** worktree: typecheck, 32 unit, build lulus. Production: anon tiada SELECT `lead`/`lawatan_harian`, tiada EXECUTE `tambah_lawatan`, RLS aktif; `/api/lawatan` Origin asing 403, Origin blog 200 (baris ujian dipadam); `/admin/masuk` 200.
- **Belum siap / TODO:** Deploy seterusnya dari branch akan membawa kod invois, jadi jalankan migrasi 0012 dahulu (perlu izin pemilik) atau ulang cara worktree.
- **Beza dari dokumen:** tiada

## [2026-12-06 22:55] — Guest's POV: 3 video konten pendek + penjana dikongsi + jadual TikTok/Facebook
- **Fasa:** luar fasa (pemasaran Guest's POV)
- **Buat apa:** Penjana dikongsi `video/jana-konten.mjs` + `video/kit-konten.html` (gaya, bokeh, lapisan gambar sebenar Ken Burns `binaFoto`/`renderFoto`, kad penutup, segmen suara `KONTEN.segmen`). 3 video `konten-{harga,tanpa-app,telefon-tetamu}/video.html`. `muzik-lembut.py` terima masa kilauan (arg 3). Post dijadual melalui Zernio (TikTok 6b1560cd…, Facebook 6b15648e…) untuk 7–9 Dis 20:30 MYT; Google Sheets kalendar konten.
- **Fail disentuh:** `landing/guests-pov/video/{jana-konten.mjs,kit-konten.html}`, `landing/guests-pov/video/konten-sudut/muzik-lembut.py`, `landing/guests-pov/video/konten-{harga,tanpa-app,telefon-tetamu}/{video.html,suara.mp3,*.mp4}`, `landing/guests-pov/konten/tiktok-batch-1.md`, `guests-pov/WORK-LOG.md`
- **Migrasi DB:** tiada
- **Env baru:** tiada
- **Diuji:** ffprobe (1080×1920, 30fps, 9/13/13.5s, AAC, < 8MB), volumedetect puncak −1.5dB, contact sheet visual; Zernio `posts_list` 6 scheduled; Sheets dibaca semula.
- **Belum siap / TODO:** tiada
- **Beza dari dokumen:** tiada
