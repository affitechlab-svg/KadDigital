# Guest's POV — Sistem operasi

App Next.js + Supabase untuk perniagaan **Guest's POV**: tuan rumah beli kod QR, tetamu scan dan
upload gambar + caption, tuan rumah buka galeri peribadi (PIN) dan muat turun ZIP.

Projek ini **berasingan** daripada app KadDigital (folder root). Landing page jualan ada di
`../landing/guests-pov/`.

## Aliran kerja pemilik (selepas customer tempah melalui WhatsApp)

1. **Admin → + Tempahan** → tampal mesej WhatsApp dari landing page → *Isi borang dari mesej* → semak → **Simpan**.
2. Selepas wang diterima → buka tempahan → pilih kaedah bayaran → **Tandakan dibayar & aktifkan**.
   Sistem jana pautan upload (untuk QR), pautan galeri dan **PIN 6 digit** (dipapar sekali sahaja).
3. Tekan **Hantar kepada customer via WhatsApp**: mesej siap dengan pautan kad, pautan upload, galeri, PIN dan tarikh tamat.
4. **🎨 Studio kad QR**: pilih tema (6 tema; pakej Asas = kad ringkas), warna, teks → **Simpan**.
   Customer boleh muat turun kad sendiri melalui pautan kad. Admin juga boleh muat turun PNG A6/A4 (300dpi) atau SVG.
5. Pada hari majlis: tetamu scan → pilih gambar → nama + caption → hantar.
6. Tuan rumah buka galeri dengan PIN: lihat gambar + ucapan, sembunyi gambar, pilih ≤50 untuk slaid (Premium), muat turun ZIP (+ `caption-ucapan.csv`).
7. **Proses tamat tempoh** (butang di senarai tempahan): tamatkan pesanan yang melepasi tempoh simpanan dan padam fail mereka.

## Laluan

| Laluan | Untuk | Akses |
|---|---|---|
| `/admin`, `/admin/tempahan/*` | Pemilik | Log masuk + `profil` admin |
| `/kad/[token]` | Customer | Pautan rahsia (kad sahaja) |
| `/u/[slug]` | Tetamu (QR) | Awam, rate-limit |
| `/g/[token]` | Customer | Pautan rahsia + PIN |
| `/s/[token]` | Customer (Premium) | Pautan rahsia + PIN |

## Pemasangan

```bash
cd guests-pov
pnpm install
cp .env.example .env.local   # isi nilai (lihat bawah)
```

1. Cipta projek Supabase **baharu** (bukan projek KadDigital).
2. Jalankan migrasi: `supabase link` kemudian `supabase db push`, atau tampal fail `supabase/migrations/*.sql` mengikut urutan dalam SQL Editor. Kemudian jalankan `supabase/seed.sql` (harga pakej).
3. **Authentication → Providers → Email**: matikan *Allow new users to sign up* (admin sahaja).
4. **Authentication → Users → Add user**: cipta akaun admin, kemudian dalam SQL Editor:
   `insert into profil (id, nama) values ('<uuid pengguna>', 'Nama Anda');`
5. Isi `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Project Settings → API
   - `SUPABASE_SERVICE_ROLE_KEY`: Project Settings → API (**rahsia**, server sahaja)
   - `NEXT_PUBLIC_URL_APP`: domain app ini, cth `https://app.guestspov.my` (pautan dalam QR!)
   - `RAHSIA_APP`: rentetan rawak ≥ 32 aksara (`openssl rand -base64 48`)
6. `pnpm dev` → http://localhost:3100/admin

> ⚠️ Tetapkan `NEXT_PUBLIC_URL_APP` kepada domain akhir **sebelum** mencetak kad. QR mengandungi pautan penuh.

## Arahan

```bash
pnpm lint && pnpm typecheck && pnpm build   # semakan wajib
pnpm test                                   # ujian unit (PIN, kuki, tarikh, WhatsApp, ZIP, kad QR)
pnpm test:aliran                            # aliran penuh dalam pelayar dengan Supabase PALSU
bash supabase/tests/jalan-ujian-sql.sh      # migrasi + RLS pada Postgres tulen (perlu superuser Postgres)
```

`pnpm test:aliran` menggunakan `e2e/supabase-palsu.mjs` (tiruan dalam memori), jadi ia **tidak**
menguji RLS atau storan Supabase sebenar. Sebelum guna untuk pelanggan sebenar, uji sekali secara manual
pada projek Supabase sebenar: tempah, aktifkan, upload dari telefon, buka galeri dengan PIN, muat turun ZIP.

## Dokumen
- `CLAUDE.md`: peraturan untuk Claude (baca dulu) · `WORK-LOG.md`: log kerja · `PROMPT-PACK.md`: prompt sedia tampal
- `docs/PRD.md`: skop, peranan, skrin, aliran · `docs/ACCEPTANCE-CRITERIA.md` · `docs/BUILD-PHASES.md`
- `docs/DATA-MODEL.md`: jadual, fungsi, polisi RLS, storan
- `docs/TECH-STACK.md`: pakej yang dibenarkan
- `PROGRESS.md`: status fasa G0–G5
