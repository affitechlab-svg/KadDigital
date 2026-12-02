# BUILD-PHASES — Guest's POV
Satu fasa satu masa. Fasa N bermula hanya selepas semua checkpoint N−1 ditanda dalam `../PROGRESS.md`.

| Fasa | Objektif | Deliverable | Siap bila… | Status |
|---|---|---|---|---|
| G0 | Rangka + DB + keselamatan | Projek Next.js, migrasi, RLS, seed | migrasi + ujian SQL lulus | ✅ |
| G1 | Admin & tempahan | log masuk, senarai, tempahan baharu, bayar → PIN | AC-1, AC-2 [T] | ✅ |
| G2 | Kad QR & hantar | studio 6 tema, PNG/SVG, mesej WhatsApp | AC-3 [T] | ✅ |
| G3 | Upload tetamu | `/u/[slug]`, signed upload, kuota | AC-4 [T] | ✅ |
| G4 | Galeri, ZIP, slaid | `/g`, `/s`, ZIP strim | AC-5 [T] | ✅ |
| G5 | QA tempatan | lint/type/test/build + aliran penuh | semua [T] lulus | ✅ |
| G5b | Supabase production | projek Singapura, migrasi 0001–0006, auth tutup daftar | AC-6 [P] DB | ✅ |
| G6 | Deploy Vercel | app LIVE, env production, `site_url` auth | URL hidup, `/admin/masuk` 200 | ✅ |
| G7 | Akaun admin + ujian sebenar (pilot) | admin log masuk; 1 majlis ujian penuh dari telefon | semua [P] AC lulus | ⬜ |
| G8 | Domain sendiri (pilihan) | cth `app.guestspov.my` → Vercel | QR dijana SEMULA dengan domain akhir | ⬜ |
| G9 | Naik taraf pelan (sebelum pelanggan berbayar) | Supabase Pro, Vercel Pro | pelan aktif | ⬜ |
