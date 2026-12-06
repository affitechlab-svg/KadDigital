# Model Data — Guest's POV

Migrasi: `supabase/migrations/`. Seed: `supabase/seed.sql`. Kemas kini fail ini dalam commit yang sama dengan sebarang perubahan migrasi.

## Enum
- `status_pesanan_t`: `baru` (menunggu bayaran) → `aktif` (dibayar, QR hidup) → `tamat` (fail dipadam) | `batal`
- `jenis_media_t`: `imej` | `video`

## Jadual

### `pakej` (sumber tunggal harga)
| Lajur | Jenis | Nota |
|---|---|---|
| kod | text PK | `mini` / `asas` / `popular` / `premium` |
| nama | text | |
| harga_sen | int | RM29 = 2900 |
| had_gambar | int null | null = tanpa had |
| tempoh_simpan_hari | int | dikira dari tarikh majlis |
| boleh_video | bool | Premium sahaja |
| slaid_maks | int | 0 = tiada slaid; Premium = 50 |
| kad_tema | bool | false = kad QR ringkas sahaja |
| susunan | int | |

Seed (migrasi 0010): Mini RM10 (50 gambar, 7h) · Asas RM39 (200, 30h) · Popular RM69 (500 + 50 video, 90h) · Premium RM89 (tanpa had + 100 video, 180h). Semua `kad_tema=true`, `slaid_maks=0`.
`had_video` (0010): null = tanpa had, 0 = tiada video. `simpan_gambar` mengira kuota imej & video **berasingan** (`KUOTA_PENUH` / `KUOTA_VIDEO_PENUH`). Bucket 40MB.

### `profil`
Admin sahaja. `id` → `auth.users`. Dicipta **manual** (tiada trigger daftar automatik).

### `pesanan`
| Lajur | Nota |
|---|---|
| kod_rujukan | `GP-1001`… (sequence) |
| nama_customer, telefon | telefon format `60123456789` |
| jenis_majlis, tajuk_majlis, tarikh_majlis, lokasi, anggaran_tetamu, catatan | |
| pakej_kod, harga_sen | harga disalin semasa tempahan |
| status, dibayar_pada, kaedah_bayaran | bayaran disahkan manual oleh admin |
| tema_kod, warna (jsonb), teks_kad (jsonb), gaya_qr | reka bentuk kad QR; `gaya_qr` = `kotak` / `bucu-lembut` (migrasi 0008). Boleh diubah admin (Studio) atau customer (`/kad/[token]`) |
| slug_upload | 10 aksara, dalam QR (`/u/[slug]`) |
| token_galeri | 24 aksara rahsia (`/g`, `/s`, `/kad`) |
| pin_hash | `scrypt$garam$hash`, PIN tidak disimpan |
| upload_tutup_pada | tarikh majlis + 7 hari, 23:59 MYT |
| simpan_hingga | **upload_tutup_pada + `tempoh_simpan_hari`**, 23:59 MYT (dikira selepas upload ditutup) |
| token_bayar | 24 aksara rahsia, unik (`/bayar/[token]`); dijana semasa tempahan dicipta (migrasi 0011; pesanan lama diisi) |
| no_invois, invois_pada | `INV-YYYY-NNNN` (berturutan setiap tahun, MYT). Diberi **automatik** oleh pencetus `beri_no_invois` bila pesanan dibayar (`aktif`/`tamat` + `dibayar_pada`); **tidak boleh diubah** selepas diberi (migrasi 0012; pesanan lama diisi ikut tarikh bayar) |
| resit_laluan, resit_dihantar_pada, kaedah_dipilih | resit diupload customer (`resit/{pesanan_id}/{uuid}.{ext}` dalam bucket `bayaran`); `kaedah_dipilih` = `bank` / `duitnow`. **Tidak** mengubah status, admin tetap sahkan bayaran |

Kekangan `aktif_lengkap`: status `aktif` wajib ada bayaran, slug, token, PIN dan tarikh.

### `gambar`
`pesanan_id`, `laluan` (`{pesanan_id}/{uuid}.{ext}`), `laluan_kecil` (`{pesanan_id}/kecil/{uuid}.jpg`, thumbnail dari pelayar tetamu), `jenis`, `jenis_mime`, `saiz_bait`, `nama_tetamu`, `caption` (≤500), `dipilih_slaid`, `disembunyi`.

### `log_akses_galeri` (migrasi 0009)
`pesanan_id`, `admin_id`, `dicipta_pada`. Setiap kali admin membuka galeri (mod bantuan). Dipaparkan kepada tuan rumah.
RLS: admin baca/tulis (admin_id = diri sendiri); anon tiada akses.

`pesanan.benarkan_sokongan` (0009, lalai `false`): admin hanya boleh buka galeri bila tuan rumah benarkan.
Kuki galeri berjenis: `c` customer (PIN, 7 hari) / `a` admin (1 jam, ditolak serta-merta jika kebenaran ditarik balik).

### `tetapan_bayaran` (migrasi 0011)
Satu baris sahaja (`id = 1`, check). `nama_bank`, `no_akaun`, `nama_pemegang`, `qr_laluan` (QR DuitNow dalam bucket
`bayaran`, `tetapan/qr-{uuid}.{ext}`), `catatan`, `minit_qr` (1–60, lalai 5: pemasa paparan QR), `dikemas_pada`.
RLS: admin baca/ubah; anon tiada akses. Halaman `/bayar/[token]` membacanya melalui service role selepas token disahkan.
GRANT: authenticated SELECT/UPDATE (ditapis RLS admin), service_role ALL.

Medan kepala invois (migrasi 0012): `nama_perniagaan` (lalai "Guest's POV"), `no_ssm`, `alamat`, `emel`, `telefon`, `nota_cukai`.

### `kiraan_invois` (migrasi 0012)
`(tahun, akhir)`: nombor invois terakhir setiap tahun. Tiada GRANT kepada anon/authenticated; hanya pencetus
`beri_no_invois()` (security definer, `before insert or update on pesanan`) & service_role.

### `lead` (migrasi 0013)
Pelawat landing page yang **isi borang tempahan sendiri** (disimpan sebelum dibawa ke WhatsApp, melalui `POST /api/lead`).
`id, pakej_kod (mini|asas|popular|premium), nama_customer, telefon (60…), jenis_majlis, tajuk_majlis, tarikh_majlis date,
lokasi, anggaran_tetamu, catatan, sumber (^[a-z0-9-]{1,30}$, lalai 'terus'), kempen, status (baru|dihubungi|jadi_tempahan|tak_jadi),
nota_admin, dicipta_pada, dikemas_kini_pada`. Tempahan dicipta dari lead (`/admin/tempahan/baru?lead=id`) → status `jadi_tempahan`.

### `lawatan_harian` (migrasi 0013)
`(tarikh, sumber) → bil`. Kiraan lawatan landing page (sekali setiap sesi pelayar) ikut sumber/akaun (`?dari=`, `utm_source`
atau teka dari referrer). **Tiada IP, kuki atau data peribadi.** Ditulis hanya oleh `tambah_lawatan()`.

### `had_kadar`
`(kunci, tetingkap) → kiraan`. Kunci = ruang + hash IP (HMAC; IP mentah tidak disimpan).

## Fungsi
- `eh_admin()`: pengguna semasa ada `profil` admin.
- `tambah_lawatan(sumber)` (0013): tambah 1 pada `lawatan_harian` hari ini (waktu Malaysia). Security definer, **service_role sahaja.**
- `semak_had_kadar(kunci, had, saat)`: tetingkap tetap, atomik. **service_role sahaja.**
- `simpan_gambar(slug, nama, caption, fail jsonb)` (dikemas kini 0007: `caption` dibaca dari **setiap item** `fail`; parameter `caption` = lalai jika item kosong): kunci baris pesanan (`for update`), semak status/tarikh tutup/kuota/video/laluan, kemudian insert. Ralat: `UPLOAD_DITUTUP`, `KUOTA_PENUH`, `VIDEO_TIDAK_DIBENARKAN`, `LALUAN_TIDAK_SAH`. **service_role sahaja.**

## Kebenaran (migrasi 20261202000006)
Supabase memberi kebenaran lalai kepada `anon`/`authenticated` untuk setiap objek baharu dalam `public`.
Migrasi 0006 membuang semuanya dan memberi semula hanya: `pakej` SELECT (anon, authenticated); `profil` SELECT
(authenticated); `pesanan`/`gambar` CRUD (authenticated, ditapis RLS admin). `simpan_gambar` & `semak_had_kadar`
**service_role sahaja**. Default privileges untuk objek akan datang turut dibatalkan.
**Setiap migrasi baharu mesti menyatakan GRANT secara eksplisit.**

## RLS (aktif pada SEMUA jadual)
| Jadual | anon | authenticated | Nota |
|---|---|---|---|
| pakej | baca | baca; tulis jika admin | |
| profil | – | baca sendiri | |
| pesanan, gambar | – | semua jika admin | tetamu/galeri melalui route handler server (service role) selepas slug/token/PIN disahkan |
| had_kadar, kiraan_invois | – | – | fungsi definer sahaja |
| tetapan_bayaran | – | baca/ubah jika admin | halaman bayaran melalui route handler server (service role) |
| lead | – | baca/ubah/padam jika admin | insert hanya oleh `/api/lead` (service role, Origin `ASAL_LANDING`, had 5/jam) |
| lawatan_harian | – | baca jika admin | tulis hanya melalui `tambah_lawatan` (service role) |

## Storan
Bucket `gambar-majlis` (peribadi, 100MB, jenis: jpeg/png/webp/heic/heif/mp4/mov). Had imej 15MB disemak di server.
Upload melalui *signed upload URL* yang dijana server. Paparan melalui *signed URL* (1 jam). Admin boleh baca & padam.

Bucket `bayaran` (peribadi, 5MB, jpeg/png/webp/pdf; migrasi 0011): `tetapan/qr-*` (QR DuitNow, diupload admin melalui
sesi admin + RLS) dan `resit/{pesanan_id}/{uuid}.*` (resit customer melalui signed upload URL dari `/api/bayar/mula`,
disahkan oleh `/api/bayar/sah`). Admin boleh baca/tulis/ubah/padam. QR dipapar kepada customer melalui signed URL
yang tamat bersama pemasa (`minit_qr` + 1 minit).
