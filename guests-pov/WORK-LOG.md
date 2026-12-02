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
