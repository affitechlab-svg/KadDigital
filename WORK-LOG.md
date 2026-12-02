# WORK-LOG.md — Log Kerja KadDigital

Format setiap entri:
```
## [Tarikh & Masa]
- Diminta: ...
- Dibuat: ...
- Status: Siap / Belum Siap / Dalam Proses
```

---

## 2026-08-23 05:20 (UTC)
- Diminta: Setup sistem dokumentasi projek sebelum mula membina apa-apa —
  CLAUDE.md (peraturan tetap + ringkasan projek), WORK-LOG.md (log kerja),
  dan PROGRESS.md (senarai peringkat siap/belum).
- Dibuat: Cipta `CLAUDE.md` dengan peraturan tetap (wajib catat log
  selepas setiap tugas, wajib baca WORK-LOG.md & PROGRESS.md sebelum
  sesi baru) serta ringkasan projek & stack (belum ditetapkan). Cipta
  `WORK-LOG.md` (fail ini) dan `PROGRESS.md` dengan peringkat asas
  projek.
- Status: Siap

## 2026-08-23 05:35 (UTC)
- Diminta: Baca & ringkaskan dokumen spesifikasi lengkap (09-BUILD-PHASES + zip 01-PRD,
  02-TECH-STACK, 03-SITEMAP-ROUTING, 04-DATA-MODEL, 05-USER-FLOWS, 06-ACCEPTANCE-CRITERIA,
  CLAUDE.md, 00-README). Cadang struktur projek. Setup projek Next.js — Fasa 0 (Scaffold)
  sahaja dari `09-BUILD-PHASES.md`, guna dummy data, Supabase disambung last.
- Dibuat:
  1. Salin semua dokumen spesifikasi ke `DEV HANDOFF DOCS/` dalam repo.
  2. Kemas kini `CLAUDE.md` root — gantikan versi generik dengan peraturan build rasmi
     projek (bahasa BM, satu sumber render kad, keselamatan RLS, fasa build, dll.),
     kekalkan `WORK-LOG.md`/`PROGRESS.md` sebagai lapisan ringkas + tambah
     `DEV HANDOFF DOCS/CHANGELOG-AUTO.md` sebagai log teknikal (per §5 CLAUDE.md).
  3. Scaffold Next.js 15 (App Router, TypeScript strict + `noUncheckedIndexedAccess`),
     Tailwind v4 dengan token warna Nocturne sebagai CSS variable global, ESLint +
     Prettier, skrip `dev/build/lint/typecheck/test/test:e2e`.
  4. Bina struktur folder kosong (`.gitkeep`) ikut `02-TECH-STACK.md §3`: `/app`
     (route groups awam/auth/client/admin + `/i/[slug]` + `/api/*`), `/komponen`
     (kad, ui, borang), `/lib` (supabase, tema, bayaran, skema, util, fixture),
     `/supabase/migrations` + `seed.sql`.
  5. `.env.example` dengan semua nama pembolehubah dari `02-TECH-STACK.md §6` (nilai
     kosong); `.gitignore` sekat `.env.local` tapi kekalkan `.env.example`.
  6. Vitest (unit smoke test) + Playwright (E2E smoke test) dipasang & lulus.
- Status: Siap — Fasa 0 selesai, semua checkpoint ditanda dalam `PROGRESS.md`.

## 2026-08-23 05:45 (UTC)
- Diminta: Teruskan ke Fasa 1 — Component library (Nocturne): semua kepingan UI platform
  (Butang, Input, TextArea, Pilihan, Toggle, RadioKad, Chip, KadPakej, KadPilihan,
  PenunjukLangkah, BarAtas, Amaran/Ralat/Kosong/Memuat, Modal, Sheet, Jadual+Paginasi,
  KadStat, MuatNaikFail, PetakWarna, TogolBahasa) + halaman `/kitchen-sink`.
- Dibuat: Bina 22 komponen presentational dalam `/komponen/ui` (props sahaja, tiada
  fetch/Supabase), semua label & mesej dalam BM, aksesibiliti (label, aria, focus-visible,
  role) pada setiap satu. Bina halaman `/kitchen-sink` yang paparkan semua komponen dalam
  pelbagai keadaan (normal/fokus/disabled/ralat). Disahkan secara visual dengan screenshot
  pada 360px & 1280px (tiada elemen terpotong), Modal & Sheet diuji buka/tutup, navigasi
  papan kekunci disahkan (fokus kelihatan jelas pada butang).
- Status: Siap — Fasa 1 selesai, semua checkpoint ditanda dalam `PROGRESS.md`.

## 2026-08-23 05:55 (UTC)
- Diminta: Teruskan ke Fasa 2 — Komponen Kad + 4 motion: `<KadJemputan>` (satu sumber
  render), 4 motion pembukaan (Sampul/Tirai/Bidai/Larut), 4 halaman kandungan kad, guna
  fixture data (kahwin & korporat), halaman dev `/kad-lab`.
- Dibuat: Bina fixture data (`lib/fixture`) + jenis TypeScript (Tema, Pesanan). Setup 5
  pasangan huruf tetap via `next/font/google` + helper suntikan tema sebagai CSS variable
  pada bekas kad sahaja. Bina komponen kad: `Pembukaan` (4 motion, sentuh untuk buka,
  butang Ulang pembukaan), `TitikPenunjuk` (offsetTop), `ButangMuzik` (no autoplay),
  `Taburan` (kelopak/hati), `HalamanUtama`, `HalamanTempat`, `HalamanKataKata` (hanya bila
  4 halaman), `HalamanPeta` (Waze/Maps + borang RSVP UI-sahaja + WhatsApp). Gabung semua
  jadi `<KadJemputan pesanan tema mod="pratonton"|"awam" />` dengan scroll-snap-type y
  mandatory, seksyen height:100% bekas (bukan 100vh). Bina `/kad-lab` untuk pilih jenis
  acara/motion/tema/pakej dan lihat kad berubah serta-merta. Disahkan secara visual:
  motion Sampul berfungsi, tukar tema (Malam Ungu ↔ Korporat Biru) tak jejas motion/pakej,
  4 halaman kandungan betul, `grep` sahkan hanya satu definisi `KadJemputan` dalam repo.
- Status: Siap — Fasa 2 selesai. Dua item belum boleh disahkan dalam sandbox ini (ukuran
  CLS Lighthouse & ujian Safari iOS sebenar) — ditangguh ke Fasa 8 Local QA, ditanda dalam
  `PROGRESS.md`.

## 2026-08-23 06:10 (UTC)
- Diminta: Teruskan ke Fasa 3 — Static pages guna seed data: semua skrin dalam sitemap
  wujud & boleh diklik hujung-ke-hujung, guna fixture (belum Supabase/auth/bayaran
  sebenar).
- Dibuat: Bina 36 laluan — 6 awam (`/`, `/harga`, `/contoh`, `/soalan-lazim`, `/terma`,
  `/privasi`), 4 auth UI-sahaja, 9 skrin aliran cipta (`/buat/pakej` + 8 langkah
  `/buat/demo/*` guna wizard state React Context dalam memori — BUKAN localStorage),
  `/i/[slug]` dengan kad awam sebenar (contoh-kahwin/korporat) + 4 halaman keadaan
  (belum terbit/ditarik/tamat tempoh/tidak wujud), 5 skrin dashboard client, 6 skrin
  admin (desktop). Tambah fixture pakej/motion/muzik/senarai pesanan/client/bayaran/
  RSVP/permintaan motion. Disahkan: semua 36 laluan pulang HTTP 200 (`curl`), aliran
  penuh `/` → daftar → 8 langkah → selesai → dashboard dilalui tanpa terperangkap
  (Playwright + screenshot), admin diuji 1280px, tiada import Supabase (`grep`),
  `lint`/`typecheck`/`build` lulus bersih.
- Status: Siap — Fasa 3 selesai, semua checkpoint ditanda dalam `PROGRESS.md`.

## 2026-08-23 12:00 (UTC)
- Diminta: Teruskan ke Fasa 4 — Database & Auth (Supabase lokal): migrasi SQL, RLS,
  seed, pelanggan Supabase, middleware sesi, auth sebenar, tukar /harga & /buat/pakej
  ke DB, ujian RLS automatik.
- Dibuat: Tulis 6 migrasi SQL lengkap (enum, semua 9 jadual, indeks, trigger, 6 fungsi
  termasuk `dapatkan_kad`/`hantar_rsvp`/`terbitkan_pesanan`, RLS pada setiap jadual,
  Storage buckets+polisi) dan `seed.sql`. **PENTING:** `supabase start` (Docker) tak
  boleh jalan dalam sandbox ini — dasar rangkaian sekat Docker Hub. Sebagai gantian,
  saya uji migrasi terhadap Postgres tulen (dipasang terus, bukan Docker) dengan stub
  minimum skema `auth`/`storage`. Semasa ujian ini saya **jumpa jubang keselamatan
  sebenar**: client asalnya boleh tukar `status='dibayar'` terus melalui RLS row-level
  sahaja — dibaiki dengan sekatan peringkat lajur (REVOKE+GRANT). Tulis pelanggan
  Supabase browser/server + middleware sesi, sambung Auth sebenar ke 4 skrin auth +
  log keluar, tukar `/harga`+`/buat/pakej` ke jadual DB sebenar, tulis ujian RLS
  automatik (Vitest) yang langkau dengan mesej jelas bila Supabase tempatan tiada.
- Status: **Kod siap, TAPI BELUM disahkan hujung-ke-hujung** — perlukan Docker yang
  tiada dalam sandbox ini. Anda perlu jalankan `supabase start` di komputer sendiri dan
  ikut langkah pengesahan dalam `PROGRESS.md` sebelum Fasa 4 ditanda 100% siap. Semua
  had & sebab dicatat jelas dalam `PROGRESS.md` dan `CHANGELOG-AUTO.md`.

## 2026-12-01 (UTC)
- Diminta: Landing page HTML untuk perniagaan baharu **Guest's POV**. Tuan rumah beli
  kod QR untuk diletak di majlis, tetamu scan dan hantar gambar berserta **caption/ucapan**,
  dan semuanya disimpan dalam galeri online.
- Dibuat: Satu fail `landing/guests-pov/index.html` (berdiri sendiri, tiada kaitan dengan
  app KadDigital). Kandungan: hero dengan gambaran kod QR dan skrin upload (nama + caption),
  masalah vs penyelesaian, 3 langkah, sorotan caption, 8 ciri, jenis majlis, 3 pakej harga
  (Asas RM49 / Standard RM99 / Premium RM199, harga cadangan), testimoni contoh, FAQ, dan
  butang WhatsApp (termasuk butang terapung). Diuji pada lebar 360px, 390px dan 1280px.
- Status: Siap. **Perlu tindakan anda:** tukar nombor WhatsApp `60XXXXXXXXX`, sahkan harga,
  dan ganti testimoni contoh dengan testimoni sebenar.

## 2026-12-01 (UTC) — Kemas kini harga Guest's POV
- Diminta: Semak harga pasaran, kemudian tukar pakej: Asas RM29 (200 gambar, 2 minggu);
  Premium kekal RM199 tanpa cetakan, ada slaid skrin dewan (50 gambar pilihan client);
  asingkan dari KadDigital (buang sebutan kad jemputan digital).
- Dibuat: Kemas kini kad harga, FAQ (tempoh simpan, masa siap, soalan slaid baharu),
  langkah 1–2, ciri, dan testimoni ikut keputusan di atas. Standard RM99 kekal.
- Status: Siap. Masih perlu: nombor WhatsApp sebenar dan testimoni sebenar.

## 2026-12-01 (UTC) — Borang tempahan Guest's POV
- Diminta: Landing page ada sistem tempahan terus yang dihantar ke WhatsApp 601136898377.
- Dibuat: Tambah seksyen "Tempah dalam 2 minit" dengan borang: pilih pakej, nama, telefon,
  jenis majlis, nama majlis, tarikh, anggaran tetamu, lokasi dan catatan. Medan wajib disemak
  (termasuk tarikh tak boleh lepas). Bila hantar, WhatsApp dibuka ke 601136898377 dengan
  semua butiran siap ditulis. Butang "Pilih" pada kad harga terus pilih pakej dalam borang.
  Semua butang Tempah kini bawa ke borang; butang WhatsApp terapung kekal untuk bertanya.
- Status: Siap. Nota: tempahan tidak disimpan di mana-mana pangkalan data, rekod hanya ada
  dalam WhatsApp anda.

## 2026-12-01 (UTC) — Tema baharu, logo & gambar Guest's POV
- Diminta: Logo lebih menarik, tema landing lebih menarik, font lebih santai, dan gambar AI
  untuk bahagian yang perlukan gambar.
- Dibuat: Tema baharu yang ceria (coral, plum, pastel peach/mint/kuning/lilac), font santai
  Fredoka (tajuk), Nunito (teks) dan Caveat (tulisan tangan untuk caption). Logo baharu:
  kamera dengan kanta berbentuk hati + tulisan "guest's pov" (`logo.svg` disediakan berasingan).
  Gambar gaya polaroid dengan caption tulisan tangan. Borang tempahan & WhatsApp kekal berfungsi.
- Gambar: sesi ini **tiada alat jana gambar AI**, jadi saya lukis 4 ilustrasi SVG (pengantin
  di pelamin, rakan selfie, keluarga dengan belon, meja kek). Saya sediakan prompt AI dalam
  `landing/guests-pov/gambar/PROMPT-GAMBAR.md`. Jana gambar, simpan dalam folder `gambar/`
  dengan nama yang betul, dan page akan guna gambar itu secara automatik.
- Status: Siap. Masih perlu: gambar AI sebenar (pilihan) dan testimoni sebenar.

## 2026-12-01 (UTC) — Pratonton online Guest's POV
- Diminta: Di mana nak tengok preview landing page.
- Dibuat: Terbitkan pratonton peribadi di claude.ai (https://claude.ai/artifact/K8BvyoUaHAKHPW3UuP8rfw).
  Tambah pautan sandaran "Buka WhatsApp" yang muncul selepas borang dihantar, untuk kes
  browser menyekat tab baharu.
- Status: Siap. Pratonton ialah salinan untuk dilihat sahaja; fail sebenar kekal di `landing/guests-pov/`.

## 2026-12-01 (UTC) — Landing page Guest's POV dalam format Blogger XML
- Diminta: Tukar landing page HTML kepada format XML (templat Blogger) dan push ke GitHub.
- Dibuat: Fail `landing/guests-pov/blogger/guests-pov-blogger.xml`, siap untuk di-upload di
  Blogger → Tema → Pulihkan. Ada juga skrip `jana-xml.py` untuk jana semula XML bila HTML diubah,
  dan `README.md` (cara pasang + cara masukkan URL gambar sebenar). Borang tempahan WhatsApp kekal.
- Status: Siap. Disahkan XML sah dan paparan sama dengan versi HTML. **Belum diuji di Blogger
  sebenar** (perlu akaun Blogger anda).

## 2026-12-01 (UTC) — Sistem operasi Guest's POV (selepas tempahan dibayar)
- Diminta: Sistem di pihak pemilik selepas customer bayar: jana kod QR ikut tema, hantar kepada
  customer, dan urus semuanya.
- Dibuat: App baharu dalam folder `guests-pov/`, berasingan daripada KadDigital:
  1. **Admin**: senarai tempahan; tempahan baharu dengan tampal mesej WhatsApp dari landing page
     (borang terisi sendiri); butang "Tandakan dibayar" yang jana pautan upload, galeri & PIN.
  2. **Hantar**: butang WhatsApp dengan mesej siap (pautan kad, pautan upload, galeri, PIN, tarikh tamat).
  3. **Studio kad QR**: 6 tema (pakej Asas = kad ringkas), ubah warna & teks, muat turun PNG A6/A4
     300dpi atau SVG. Customer juga ada halaman sendiri untuk muat turun kad.
  4. **Tetamu**: scan QR, pilih gambar, tulis nama & caption, hantar (mesra telefon).
  5. **Galeri tuan rumah** (dengan PIN): gambar + ucapan, sembunyi gambar, pilih 50 untuk slaid
     (Premium), muat turun ZIP berserta senarai caption. **Slaid skrin dewan** skrin penuh.
  6. Butang "Proses tamat tempoh" untuk padam galeri yang lepas tempoh.
- Diuji: Aliran penuh dari log masuk admin hingga muat turun ZIP berjalan dalam browser (guna
  Supabase tiruan), QR semua tema boleh di-scan, keselamatan database diuji (12 ujian lulus).
  Dalam ujian saya jumpa & baiki 3 pepijat sebelum siap (paling penting: PIN hilang dari skrin
  selepas tekan "Tandakan dibayar").
- Status: Kod siap. **Perlu tindakan anda** sebelum guna dengan pelanggan sebenar: cipta projek
  Supabase baharu, ikut langkah dalam `guests-pov/README.md`, dan uji sekali dengan telefon
  sebenar. Supabase sebenar tidak dapat dijalankan dalam sandbox ini.

## 2026-12-02 (UTC) — Baiki upload templat Blogger ("Could not upload theme")
- Diminta: Fail XML Blogger gagal di-upload dari telefon dengan ralat "Could not upload theme".
- Dibuat: Blogger tidak beri sebab, jadi saya buang semua punca yang boleh dikawal dari pihak kita:
  (1) fail kini teks ASCII tulen, dengan emoji dan simbol ditulis sebagai kod supaya tidak rosak di telefon;
  (2) struktur ikut templat standard Blogger (tambah `all-head-content`, buang tetapan widget
  versi 3 yang ketat). Saya tambah juga fail kecil `ujian-blogger-minimum.xml` untuk uji sama ada
  upload berfungsi, dan panduan baharu dengan cara alternatif "Edit HTML → tampal kod" yang memaparkan
  mesej ralat tepat.
- Status: Siap. Rupa page tidak berubah dan borang WhatsApp masih betul. **Belum diuji di Blogger
  sebenar** (tidak boleh dari sandbox). Sila cuba fail ujian dahulu, sebaiknya dari komputer.

## 2026-12-02 (UTC) — Ubah ayat landing page Guest's POV
- Diminta: Tukar tagline utama, tambah ayat cerita, tukar tajuk Ciri, tambah soalan FAQ tentang jurugambar,
  dan jana semula XML Blogger.
- Dibuat:
  - Tajuk utama kini **"Digital photobook by guest"**, dengan ayat tulisan tangan di bawahnya:
    "Gambar adalah cerita. Cerita dari tetamu juga ada kenangan indah."
  - Tajuk bahagian Ciri: **"POV tetamu, kenangan anda."**
  - FAQ baharu di atas sekali: **"Saya dah ada jurugambar. Kenapa perlu Guest's POV?"** Jawapannya: tetamu
    menangkap sudut tak dijangka yang tak dapat dirakam kamera profesional; Guest's POV melengkapkan,
    bukan menggantikan jurugambar.
  - Tajuk tab browser dikemas kini. Fail XML Blogger dijana semula.
- Status: Siap. Upload semula `guests-pov-blogger.xml` ke Blogger (Tema → ▾ → Pulihkan).
  Setup token Supabase/Vercel ditangguhkan atas permintaan anda.

## 2026-12-02 (UTC) — Perkemas ayat landing page (hook)
- Diminta: Jadikan ayat-ayat baharu lebih menarik dan ada hook.
- Dibuat:
  - Label atas: **"Satu QR. Ratusan kenangan."**
  - Tajuk: **"Digital photobook, by guest"**, dengan "by guest" ditonjolkan.
  - Tagline: *"Setiap gambar ada cerita. Biar tetamu yang menceritakannya."*
  - Ayat pembuka (hook): "Momen terindah majlis anda sedang dirakam sekarang… dalam telefon tetamu. …"
  - Ciri: **"Dari POV tetamu, jadi kenangan anda."** + ayat sokongan.
  - FAQ jurugambar dibuka dengan *"Jurugambar merakam majlis anda. Tetamu merakam rasa majlis anda."*
  - XML Blogger dijana semula.
- Status: Siap. Upload semula XML ke Blogger.

## 2026-12-02 (UTC) — Hook "Psst…" + kemaskan bahasa landing page
- Diminta: Tambah ayat "Psst… tetamu anda ada kamera telefon yang padu tau" dan nasihat sama ada bahasa
  rojak atau satu bahasa.
- Keputusan: BM santai + istilah yang memang biasa disebut (scan, caption, QR, app, link). Tagline
  jenama "Digital photobook, by guest" kekal BI.
- Dibuat:
  - Tajuk bahagian "Kenapa" kini **"Psst… tetamu anda ada kamera telefon yang padu tau. 📱"**, diikuti
    "Ratusan gambar diambil sepanjang majlis. Tapi berapa banyak yang betul-betul sampai kepada anda? …"
  - Kemaskan frasa janggal: "via" → "melalui", "keutamaan" → "diutamakan", "dikunci PIN" → "berkunci PIN",
    "Tiada app" → "Tak perlu app", "galeri online" → "galeri dalam talian".
  - XML Blogger dijana semula.
- Status: Siap. Upload semula XML ke Blogger.

## 2026-12-02 (UTC) — Setup database Supabase sebenar (akaun baharu)
- Diminta: Sambung setup Supabase guna akaun baharu (e-mel lain) supaya tidak bercampur.
- Dibuat: Projek **guests-pov** dicipta di Singapura dalam organisasi "Guest's POV". Semua jadual,
  keselamatan dan harga pakej dipasang. Pendaftaran awam ditutup (admin sahaja).
- Isu keselamatan dijumpai & dibaiki: Supabase sebenar secara lalai benarkan orang awam memanggil
  fungsi dalaman upload terus (boleh memintas semakan fail). Ditutup dengan migrasi baharu dan diuji
  pada Supabase sebenar (6/6 ujian lulus). Ujian tempatan kini meniru tingkah laku ini.
- Status: Database siap. Seterusnya: token Vercel untuk deploy app, kemudian cipta akaun admin.

## 2026-12-02 (UTC) — Prompt pack Guest's POV + log berasingan
- Diminta: Sesuaikan "Vibe Coding 101 Prompt Pack" kepada sistem Guest's POV supaya ikut langkah & jimat token.
- Dibuat: `guests-pov/PROMPT-PACK.md` (Kotak Idea diisi, status fasa, prompt sedia tampal G6–G8, tips
  jimat token). Folder `guests-pov/` kini ada `CLAUDE.md`, `WORK-LOG.md` dan dokumen PRD/Acceptance
  Criteria/BUILD-PHASES sendiri. **Mulai sekarang log kerja Guest's POV ditulis dalam `guests-pov/WORK-LOG.md`.**
- Status: Siap.
