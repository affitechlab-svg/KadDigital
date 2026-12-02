# CLAUDE.md — Guest's POV (baca dulu sebelum buat apa-apa)

Sistem: **Guest's POV**, "Digital photobook, by guest". Tuan rumah beli kod QR. Tetamu scan, upload gambar + caption.
Tuan rumah buka galeri (PIN), muat turun ZIP, dan slaid skrin dewan (Premium).
Projek ini **berasingan** daripada KadDigital (folder root). Jangan sentuh fail di luar `guests-pov/` dan
`landing/guests-pov/` kecuali diminta.

## Mula setiap sesi (jimat token)
1. Baca **`PROGRESS.md`** dan **5 entri terakhir `WORK-LOG.md`** sahaja. Jangan baca semua fail.
2. Baca dokumen lain **hanya bila perlu** untuk tugas itu:
   - `docs/PRD.md`: skop, peranan, skrin, aliran
   - `docs/ACCEPTANCE-CRITERIA.md`: "siap bila…"
   - `docs/BUILD-PHASES.md`: fasa & checkpoint
   - `docs/DATA-MODEL.md`: jadual, RLS, storan
   - `docs/TECH-STACK.md`: pakej dibenarkan
3. Ringkaskan kepada pemilik: apa dah siap, apa seterusnya. Tunggu arahan.

## Peraturan WAJIB
- **Satu fasa satu masa** ikut `docs/BUILD-PHASES.md`. Jangan bina ciri dalam senarai "Tangguh" (`docs/PRD.md`).
- Pemilik bukan developer: terangkan dalam **BM mudah**, beritahu apa yang dia kena klik sendiri.
- UI, mesej ralat & nama kod dalam **Bahasa Melayu**. TypeScript strict, tiada `any`, Zod di server, komponen < 300 baris.
- Harga datang dari jadual `pakej`. **Jangan hardcode.**
- **Keselamatan:**
  - RLS pada setiap jadual.
  - Setiap migrasi baharu **mesti GRANT secara eksplisit**, kerana Supabase beri kebenaran lalai (lihat migrasi 0006).
  - `SUPABASE_SERVICE_ROLE_KEY` & `RAHSIA_APP` di server sahaja, tidak pernah dalam repo atau chat.
- Tukar skema DB → kemas kini `docs/DATA-MODEL.md` dalam commit yang sama.
- Sebelum lapor "siap":
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` (dalam `guests-pov/`)
  - Jika sentuh DB: `bash supabase/tests/jalan-ujian-sql.sh`
- Mobile dahulu (360/390px). Admin desktop.

## Log (selepas SETIAP tugas, tanpa diminta)
- Tambah entri ringkas ke **`WORK-LOG.md`** (folder ini) dengan format:
  `## YYYY-MM-DD — Tajuk` · Diminta · Dibuat · Diuji · Status.
- Tanda checkpoint dalam `PROGRESS.md`.
- Jangan edit entri lama. Pembetulan = entri baharu.

## Production (rujukan)
| Perkara | Nilai |
|---|---|
| Supabase | projek `guests-pov`, ref `hochauwnexmsgwdeefpv`, ap-southeast-1 (Singapura), akaun berasingan |
| Vercel | projek `guests-pov`, akaun `recastarts-2814` (Hobby) → **https://guests-pov.vercel.app** · deploy semula: dalam `guests-pov/` jalankan `npx vercel@65.17.0 deploy --prod --yes --token <token>` |
| WhatsApp perniagaan | 601136898377 |
| Landing page | `../landing/guests-pov/` (HTML + Blogger XML; jana XML: `python3 ../landing/guests-pov/blogger/jana-xml.py`) |
| Branch kerja | ditetapkan setiap sesi; jangan push ke branch lain tanpa izin |
