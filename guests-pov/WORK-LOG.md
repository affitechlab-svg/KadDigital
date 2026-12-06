# WORK-LOG — Guest's POV

Log ringkas untuk pemilik. Entri terbaru di bawah. Sejarah penuh sebelum 2026-12-02 ada dalam `../WORK-LOG.md`.

## 2026-12-01 — Landing page & sistem dibina (ringkasan)
- Dibuat:
  - Landing page (HTML + templat Blogger), borang tempahan ke WhatsApp.
  - App sistem (admin, kad QR 6 tema, upload tetamu, galeri PIN, ZIP, slaid).
- Diuji: ujian unit, aliran penuh dalam browser (Supabase tiruan), keselamatan DB tempatan.
- Status: Siap. Landing page hidup di Blogger.

## 2026-12-02 — Database Supabase sebenar
- Dibuat:
  - Projek `guests-pov` (Singapura) dalam akaun Supabase berasingan. Migrasi + harga pakej dipasang,
    pendaftaran awam ditutup.
  - Tutup isu kebenaran lalai Supabase (migrasi 0006).
- Diuji: 6 ujian keselamatan pada Supabase sebenar lulus; 13 semakan SQL tempatan lulus.
- Status: Siap. Seterusnya: deploy Vercel (G6).

## 2026-12-02 — Prompt pack disesuaikan + dokumen lengkap
- Diminta: Sesuaikan "Vibe Coding 101 Prompt Pack" dengan sistem ini supaya kerja ikut langkah dan jimat token.
- Dibuat:
  - `PROMPT-PACK.md`: Kotak Idea diisi, status setiap fasa, prompt sedia tampal untuk langkah seterusnya.
  - `CLAUDE.md` + `WORK-LOG.md` khas untuk folder ini.
  - `docs/PRD.md`, `docs/ACCEPTANCE-CRITERIA.md`, `docs/BUILD-PHASES.md`.
- Status: Siap.

## 2026-12-02 — G6: App LIVE di Vercel
- Dibuat: App sistem kini hidup di **https://guests-pov.vercel.app** (akaun Vercel baharu, pelan Hobby).
  Tetapan rahsia disimpan dalam Vercel sahaja, tidak dalam kod. Log masuk Supabase dihalakan ke URL ini.
- Diuji: halaman log masuk dibuka (200), /admin tanpa log masuk dihalakan ke log masuk, pautan salah → 404,
  app boleh dibuka orang awam tanpa akaun Vercel, dan app berhubung dengan database sebenar.
- Status: Siap. Seterusnya G7: cipta akaun admin di Supabase, kemudian ujian majlis sebenar dari telefon.

## 2026-12-02 — G7 (mula): akaun admin
- Dibuat: Pengguna Supabase pemilik (dicipta sendiri, disahkan) dijadikan admin dalam jadual `profil`.
  Kata laluan hanya diketahui pemilik.
- Diuji: 1 admin dalam `profil`; e-mel disahkan.
- Status: Pemilik boleh log masuk di https://guests-pov.vercel.app/admin. Seterusnya: ujian majlis sebenar (AC [P]).

## 2026-12-02 — Caption berasingan untuk setiap gambar
- Diminta: Semasa ujian G7, 3 gambar hanya ada satu kotak caption. Mahu caption berbeza untuk setiap gambar;
  nama cukup sekali.
- Dibuat:
  - Halaman upload tetamu kini ada **Nama** sekali di atas, dan **setiap gambar ada kotak caption sendiri**
    di sebelah gambarnya (pilihan).
  - Database dikemas kini (migrasi 0007) dan app dideploy semula.
  - Ayat landing page dikemas kini: "…setiap satu dengan caption sendiri" (XML Blogger dijana semula).
- Diuji:
  - Ujian aliran penuh: 3 gambar, 2 dengan caption berbeza, 1 tanpa caption; galeri papar betul.
  - Ujian SQL: caption setiap gambar disimpan.
  - Production: migrasi berjaya, keselamatan kekal; borang baharu hidup.
- Status: Siap. Sila uji semula langkah 5–6 G7 dari telefon. Upload semula XML landing page ke Blogger.

## 2026-12-02 — Customer reka kad sendiri + corak QR + tempoh simpan
- Diminta (maklum balas ujian G7):
  - Customer boleh pilih reka kad.
  - "Standee" mengelirukan.
  - 2 butang PNG nampak macam "dah dipilih".
  - SVG tak boleh diedit.
  - Galeri patut disimpan dikira selepas upload ditutup.
- Dibuat:
  - Halaman kad customer kini **studio**: pilih tema & hiasan, **corak QR (Kotak / Bucu lembut)**, warna,
    teks → Simpan. Admin juga boleh ubah di Studio.
  - Butang muat turun kini sama rupa dengan penerangan: "Kad meja (A6) · untuk meja tetamu",
    "Poster berdiri (A4) · untuk bingkai/standee". SVG hanya di Studio admin ("untuk pereka grafik").
  - **Tempoh simpanan galeri kini dikira selepas upload ditutup** (contoh Premium: upload tutup 9 Dis 2026,
    galeri simpan hingga 9 Dis 2027). Tempahan sedia ada dikemas kini. FAQ landing page + XML dikemas kini.
- Diuji:
  - QR 7 tema × 2 corak boleh di-scan (14/14, OpenCV).
  - Aliran penuh lulus, termasuk customer tukar tema + corak dan pilihan kekal selepas muat semula.
  - Production: migrasi 0008, deploy, halaman kad papar studio baharu.
- Status: Siap. Upload semula XML landing page ke Blogger.

## 2026-12-02 — Privasi galeri, Kunci galeri, Padam gambar
- Diminta: Galeri tidak minta PIN; gambar nampak "bercampur"; bagaimana privasi admin vs customer.
- Disiasat:
  - Tiada gambar bercampur: semua 6 gambar milik tempahan GP-1001 yang sama (2 sesi upload).
  - PIN tidak diminta kerana galeri mengingati PIN 7 hari / dibuka dari panel admin.
- Dibuat:
  - **Admin hanya boleh buka galeri jika tuan rumah benarkan** (suis dalam "🔐 Privasi galeri", lalai TUTUP).
    Setiap akses admin **direkod** dan dipaparkan kepada tuan rumah. Tarik balik kebenaran = admin terus disekat.
    Akses admin tamat dalam 1 jam.
  - **🔒 Kunci galeri**: PIN diminta semula di telefon itu.
  - **🗑️ Padam gambar** (dengan pengesahan) oleh tuan rumah, atau admin yang dibenarkan.
  - FAQ landing page dikemas kini tentang privasi (XML dijana semula).
  - Semua kuki galeri lama tidak sah lagi, jadi PIN akan diminta sekali lagi.
- Diuji:
  - Aliran penuh 19 langkah lulus (termasuk privasi, padam, kunci).
  - Ujian SQL jadual log lulus.
  - Production: migrasi 0009, padam/suis tanpa PIN ditolak, galeri minta PIN.
- Status: Siap. Upload semula XML landing ke Blogger.

## 2026-12-02 — Video motion penerangan servis
- Diminta: Video motion untuk terangkan Guest's POV kepada customer.
- Dibuat: Video menegak 9:16, 30 saat, dengan muzik latar ceria (dijana sendiri, bebas hak cipta):
  hook "Psst…", masalah gambar tenggelam dalam WhatsApp, logo, 3 langkah (QR → upload + caption → galeri PIN),
  6 kelebihan, harga & butang tempah WhatsApp. Fail: `landing/guests-pov/video/guests-pov-explainer-9x16.mp4` (3.3MB).
  Boleh dijana semula selepas tukar teks/harga (lihat README video).
- Diuji: 1080×1920, 30fps, 30.0s, audio AAC (purata −16dB, puncak −1.9dB); semakan bingkai daripada MP4 sebenar;
  teks dalam zon selamat Reels/TikTok.
- Status: Siap.

## 2026-12-04 — Pakej baharu + copywriting landing yang menjual
- Diminta: 4 pakej baharu; buang slaid skrin dewan & kad cetak; hook dan copywriting yang convert.
  - RM10: 50 gambar
  - RM39: 200 gambar
  - RM69: 500 gambar + 50 video pendek
  - RM89: tanpa had + 100 video
- Dibuat:
  - **Pakej:**
    - Mini RM10 (7 hari) · Asas RM39 (1 bulan) · **Popular RM69 ⭐** (3 bulan) · Premium RM89 (6 bulan)
    - semua dengan kad QR digital ikut tema (cetak sendiri)
    - video pendek ±15 saat, maks 40MB
  - **Sistem:**
    - kuota gambar & video dikira berasingan
    - tetamu nampak baki "x gambar · y video lagi"
    - slaid tidak lagi dipapar
    - database production dikemas kini
  - **Landing:**
    - CTA "Tempah dari RM10"
    - hook harga "Satu jurugambar = satu sudut. 100 tetamu = 100 sudut."
    - "Mula RM10, kurang daripada harga sepinggan nasi minyak"
    - "kurang 25 sen seorang" (300 tetamu, Popular)
    - "⚡ QR siap hari yang sama"
    - CTA akhir "Majlis dah dekat?"
    - FAQ video baharu; semua sebutan slaid/fail cetak dibuang
    - borang 4 pakej
    - XML Blogger dijana semula
  - **Video penerangan** dijana semula dengan harga baharu.
- Diuji:
  - Ujian aliran penuh lulus; ujian SQL (kuota video berasingan) lulus
  - Landing: borang hantar "Popular (RM69)", tiada skrol mendatar
  - Production: 4 pakej betul, deploy berjaya
- Status: Siap. Nota: tempahan ujian GP-1001 kekal Premium dengan harga lama (RM199) yang direkod semasa tempahan.
  Upload semula XML ke Blogger.

## 2026-12-04 — Prompt gambar AI "behind the scene"
- Diminta: Prompt gambar untuk momen di luar kamera jurugambar (tetamu ambil lauk, lepak tepi dewan, basuh pinggan, budak main di walkway pengantin).
- Dibuat: Seksyen baharu dalam `landing/guests-pov/gambar/PROMPT-GAMBAR.md`: 8 prompt sedia salin (`bts-*.jpg`), panduan gaya "gambar telefon tetamu", 4 idea caption hook untuk media sosial.
- Diuji: semakan paparan markdown.
- Status: Siap. Gambar `bts-*` untuk konten media sosial; belum dipaparkan di landing page.

## 2026-12-04 — Prompt gambar AI: geng reunion
- Diminta: Satu prompt untuk geng reunion datang majlis, 5–10 orang dalam satu gambar, posing random.
- Dibuat: Prompt ke-9 `bts-geng-reunion.jpg` dalam `landing/guests-pov/gambar/PROMPT-GAMBAR.md` (boleh tukar 5/10 orang) + 1 idea caption.
- Diuji: semakan paparan markdown.
- Status: Siap.

## 2026-12-04 — Tema warna baharu, gambar sebenar, video harga termurah
- Diminta: (1) video hanya tunjuk pakej paling murah; (2) masukkan 6 gambar ke landing page; (3) tukar tema warna ikut rujukan Clay Red / Bone White / Acid Green.
- Dibuat:
  - **Video:** babak akhir kini "Mula RM10 sahaja! 🍛 · Kurang dari harga sepinggan nasi minyak · QR siap hari yang sama ⚡" (4 harga dibuang). MP4 dijana semula.
  - **Gambar:** pelamin, selfie, keluarga, reunion dipasang (hero, dinding polaroid, tempahan). Seksyen baharu **"Behind the scene: Momen ni jurugambar tak sempat tangkap. Tetamu anda sempat."** dengan gambar budak di walkway & pakcik lepak.
  - **Tema:** latar Bone White #F2E8DC, warna utama Clay Red #C15334, butang tempah & sorotan Acid Green #B6FF2E. Bahagian "Psst…" kini blok merah tanah liat. Logo ikut warna baharu.
  - **XML Blogger:** gambar dibenam terus dalam XML (tak perlu upload gambar ke Blogger).
- Diuji: landing 360/1280px tiada skrol mendatar, tiada ralat JS, semua 9 slot gambar dimuat; XML sah (xmllint, ASCII) dengan 9 gambar terbenam; video 1080×1920, 30s, bingkai harga disemak.
- Status: Siap. Upload semula XML ke Blogger.

## 2026-12-05 — Suara ElevenLabs dalam video penerangan
- Diminta: Padankan audio suara ElevenLabs dengan video POV, pastikan sync.
- Dibuat: Setiap babak video kini bertukar tepat ketika ayatnya disebut (Psst… → WhatsApp → logo → Satu/Dua/Tiga → kelebihan → RM10). Cip "Tak perlu app", "Kualiti asal", "Privasi terjamin" muncul ikut sebutan. Muzik latar kekal tetapi diperlahankan automatik bila suara bercakap.
- Diuji: 13 bingkai pada permulaan setiap ayat disemak (babak betul); 1080×1920, 30.0s; purata −16dB, puncak −1.3dB.
- Status: Siap.

## 2026-12-05 — Video penerangan: tema baharu + gambar sebenar
- Diminta: Tukar tema video ikut landing page dan guna gambar sebenar, bukan ilustrasi.
- Dibuat: Warna video kini Clay Red / Bone White / Acid Green (butang "Tempah sekarang" hijau acid). Semua ilustrasi diganti gambar sebenar: 5 telefon di hook, gambar dalam group WhatsApp, skrin upload tetamu, dan 4 polaroid galeri (pelamin, reunion, keluarga, budak di walkway). Suara & penyegerakan kekal sama.
- Diuji: 8 bingkai kunci disemak; 30.0s, puncak audio −1.3dB.
- Status: Siap.

## 2026-12-05 — Buang nombor telefon dari video
- Diminta: Buang nombor telefon dalam video.
- Dibuat: Baris "WhatsApp 011-3689 8377" di babak akhir dibuang; tagline "Satu QR. Ratusan kenangan." dinaikkan sedikit.
- Diuji: bingkai akhir disemak (tiada nombor); video 30.0s.
- Status: Siap.

## 2026-12-05 — Invois & halaman bayaran (bank / DuitNow QR + pemasa 5 minit + resit)
- Diminta: Templat invois kepada customer selepas tempahan, dengan maklumat bank & harga; pilihan Online Banking atau DuitNow QR dengan pemasa (seperti TikTok Shop); customer upload resit.
- Dibuat: Halaman admin baharu **💳 Bayaran** (`/admin/tetapan`) untuk isi nama bank, no akaun, nama pemegang, catatan, upload gambar QR DuitNow dan minit pemasa. Di butiran tempahan (status baru): kotak "Invois & bayaran" dengan butang **Hantar invois via WhatsApp** (harga dari tempahan, bank, link bayaran) dan paparan resit. Halaman customer `/bayar/...`: ringkasan invois, tab Online Banking (butang Salin) / DuitNow QR (pemasa 5:00, QR kabur bila tamat, jana semula, simpan QR), upload resit. Lencana "🧾 Resit diterima" dalam senarai tempahan. Bayaran tetap disahkan oleh admin ("Tandakan dibayar").
- Diuji: lint, typecheck, 24 ujian unit, build, ujian SQL (anon ditolak), ujian aliran penuh dalam pelayar (semua lulus), skrin 360/390px. Production: migrasi 0011 dijalankan, deploy Vercel, `/bayar/salah` 404, `/admin/tetapan` perlu log masuk.
- Status: Siap. Pemilik perlu isi akaun bank & upload QR DuitNow di `/admin/tetapan`.

## 2026-12-05 — Admin: tempat jelas untuk semak resit customer
- Diminta: Bila customer dah bayar & upload resit, di mana nak semak?
- Dibuat: Halaman utama admin kini papar banner hijau "🧾 N resit menunggu semakan" (tekan untuk semak). Tab tapisan baharu "🧾 Resit perlu disemak" (resit terbaru di atas). Dalam butiran tempahan, gambar resit terus dipapar dalam kotak "Invois & bayaran" (PDF: butang buka). Banner hilang selepas "Tandakan dibayar".
- Diuji: lint, typecheck, 24 ujian unit, build, ujian aliran penuh (banner → tapisan → pratonton resit → sahkan → banner hilang). Deploy production.
- Status: Siap.

## 2026-12-05 — Invois hitam putih bila tempahan disahkan
- Diminta: Salinan invois untuk diberi kepada customer & simpan untuk cukai; templat hitam putih.
- Dibuat: Bila admin tekan "Tandakan dibayar", tempahan dapat nombor invois automatik INV-tahun-0001, 0002… (berturutan, tidak boleh diubah). Halaman invois A4 hitam putih dengan butang "Cetak / Simpan PDF". Link invois masuk dalam mesej WhatsApp pengesahan, di halaman bayaran customer, dan di butiran tempahan admin. Menu 💳 Bayaran ada bahagian baharu "Maklumat perniagaan" (nama, SSM, alamat, e-mel, telefon, nota cukai).
- Diuji: lint, typecheck, 24 ujian unit, build, ujian SQL (nombor berturutan & kekal, jadual kiraan tertutup), ujian aliran penuh (invois 404 sebelum bayar, kandungan & RM 69.00 betul, 390px & mod cetak).
- Status: Kod siap & di-push. BELUM di production: migrasi 0012 disekat oleh semakan keselamatan, menunggu izin pemilik; deploy ditangguh sehingga migrasi dijalankan.

## 2026-12-05 — Video konten 10s "Jurugambar 1 sudut, tetamu tangkap SEMUA"
- Diminta: Video menegak 10s dari gambar rujukan (jurugambar + 3 telefon tetamu) dengan ending photobook, teks, muzik & suara ElevenLabs. Kemudian minta suara dijana semula dengan 2 suara Aisyah.
- Dibuat: Akaun ElevenLabs pelan percuma tak boleh jana video AI, jadi gambar dianimasikan sendiri: zum ke jurugambar → masuk ke skrin telefon nenek, budak menari, geng selfie → gambar terbang jadi photobook dalam telefon → logo + "Satu QR. Semua kenangan." + "Dari RM10". Suara: 4 take Aisyah (2 Lifestyle, 2 Luxury) + 1 Jessica; video guna Aisyah Lifestyle take 2. Muzik piano lembut dijana sendiri.
- Diuji: 1080×1920, 30fps, tepat 10.0s, 5.4MB, puncak audio −1.5dB; semakan bingkai (teks tidak bertindih, dalam zon selamat).
- Status: Siap. Fail: `landing/guests-pov/video/konten-sudut/guests-pov-sudut-9x16.mp4`.

## 2026-12-05 — Video konten 17s "Majlis lagi 2 hari, photographer belum ada? Psst… hack jimat"
- Diminta: Video untuk customer last minute (majlis lagi 2 hari, jurugambar belum ada): hack jimat guna Guest's POV, masih ada galeri kenangan. Video dibuat di sini; ElevenLabs untuk audio sahaja. Invois ditangguh.
- Dibuat: Video 17s: kalendar H-2 + chat jurugambar "dah penuh" → "Psst… hack nak jimat" → logo → tetamu scan QR → galeri terisi → "Jimat", "Kenangan tetap ada", "Dari RM10 · QR siap hari ini". Suara Aisyah Lifestyle (2 take, guna take 2), muzik ceria dijana sendiri.
- Diuji: 1080×1920, 30fps, 17.0s, 2.8MB, puncak audio −1.3dB; semakan bingkai setiap babak.
- Status: Siap. Fail: `landing/guests-pov/video/konten-last-minit/guests-pov-last-minit-9x16.mp4`.

## 2026-12-06 — Jejak leads & akaun mana bawa pelawat landing page
- Diminta: Nak tahu siapa view landing page dari akaun mana, dan leads untuk follow up.
- Dibuat: (1) Lead disimpan bila orang isi borang tempahan di landing page, walaupun tak tekan Hantar dalam WhatsApp. (2) Pautan khas setiap akaun (`?dari=tiktok`, `ig`, `fb`, `wa-status`, atau nama sendiri), lawatan dikira ikut akaun (tanpa data peribadi). (3) Admin menu baharu **📇 Leads**: jadual lawatan & leads ikut akaun, senarai leads dengan lencana H-n (berapa hari lagi majlis), butang "Follow up WhatsApp", status & nota, "Cipta tempahan" (borang terisi), padam. Banner "lead baharu" di halaman utama admin. Nota PDPA di borang landing. Pelawat yang hanya melihat tidak boleh dikenal pasti (undang-undang & teknikal).
- Diuji: lint, typecheck, 32 ujian unit, build, ujian SQL (anon ditolak, bukan admin 0 baris, admin tak boleh tambah terus), ujian aliran penuh (landing sebenar → lawatan & lead → admin follow up → cipta tempahan). XML Blogger dijana semula (sah, ASCII).
- Status: Kod siap & di-push. BELUM di production: perlu URL blog (env `ASAL_LANDING`) dan keputusan pemilik kerana deploy turut membawa kod invois (migrasi 0012 belum dijalankan).

## 2026-12-06 — Leads LIVE di production (tanpa invois)
- Diminta: Pemilik beri URL blog https://guestspov.blogspot.com.
- Dibuat: Database leads dipasang di production (migrasi 0013). URL blog ditetapkan di Vercel. Deploy versi Leads SAHAJA (kod invois diasingkan dan tidak dinaikkan kerana invois masih ditangguh).
- Diuji: data dari laman lain ditolak (403); lawatan dari blog diterima (200, baris ujian dipadam semula); orang awam tiada akses jadual leads; `/admin/masuk` 200.
- Status: Siap. Pemilik perlu upload XML baharu ke Blogger dan letak link `?dari=` di bio setiap akaun.

## 2026-12-06 — 3 konten TikTok + Facebook (Harga RM10, Tak perlu app, Galeri telefon tetamu)
- Diminta: 3 konten seterusnya dari kalendar yang paling tarik lead, post penuh, video + suara, jadual TikTok 8–10 malam, senarai dalam Google Sheets. Kemudian: video guna lebih banyak gambar sebenar; video A sebut "serendah RM10" sahaja; jadual juga di Facebook.
- Dibuat: Konten #15 (harga), #6 (tak perlu app), #1 (gambar dalam telefon tetamu, tanpa angka 80% yang tiada sumber). Suara Aisyah (ElevenLabs), video dibina di sini dengan gambar majlis sebenar penuh skrin (Higgsfield connector baca sahaja & 0 kredit). Teks post dalam `landing/guests-pov/konten/tiktok-batch-1.md`. Dijadual: TikTok @guestpov1 + Facebook "Guest's POV", 7/8/9 Dis 8:30 malam (Facebook guna link `?dari=fb` untuk jejak leads). Google Sheets "Guest'POV — Kalendar Konten" dicipta.
- Diuji: setiap video 1080×1920, 30fps, 9–13.5s, < 8MB, puncak audio −1.5dB; 6 post berstatus "scheduled" dalam Zernio; Sheets dibaca semula.
- Status: Siap. Kredit ElevenLabs: 3 jana suara × 2 take.
