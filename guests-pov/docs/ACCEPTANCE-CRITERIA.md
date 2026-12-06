# Acceptance Criteria — Guest's POV ("siap bila…")

Tanda ✅ hanya selepas diuji. **[T]** = diuji dengan Supabase tiruan/tempatan · **[P]** = mesti diuji di production.

## AC-1 Admin
- [x] [T] Tanpa log masuk, `/admin` dihalakan ke `/admin/masuk`. Pengguna bukan admin dapat 404.
- [x] [T] Kata laluan salah ditolak dengan mesej BM.
- [ ] [P] Admin sebenar boleh log masuk di production.

## AC-2 Tempahan & bayaran
- [x] [T] Tampal mesej WhatsApp dari landing page mengisi 9 medan dengan betul.
- [x] [T] "Tandakan dibayar" memaparkan PIN 6 digit **sekali** + butang WhatsApp dengan semua link.
- [x] [T] PIN disimpan sebagai hash sahaja. "Hantar semula" menjana PIN baharu.
- [ ] [P] Mesej WhatsApp sampai ke telefon customer dan semua link boleh dibuka.
- [x] [T] Admin simpan tetapan bayaran (bank + QR DuitNow) di `/admin/tetapan`; anon tidak boleh baca `tetapan_bayaran`.
- [x] [T] Invois WhatsApp mengandungi jumlah dari `pesanan.harga_sen`, maklumat bank dan link `/bayar/[token]`.
- [x] [T] `/bayar/[token]`: jumlah betul, butang Salin no akaun, QR DuitNow dengan pemasa 5:00 → kabur bila tamat → jana semula.
- [x] [T] Customer upload resit (gambar/PDF ≤5MB); status kekal `baru`; admin nampak "Resit diterima" + boleh lihat resit.
- [x] [T] Selepas admin sahkan, `/bayar/[token]` papar "Bayaran telah disahkan"; token salah / tempahan batal = 404.
- [x] [T] Bila disahkan dibayar, pesanan dapat no invois `INV-YYYY-NNNN` berturutan yang tidak boleh diubah; `kiraan_invois` tertutup kepada anon/authenticated.
- [x] [T] `/invois/[token]` (hitam putih, A4): maklumat perniagaan, DIBAYAR, customer, pakej, RM; 404 sebelum dibayar; link dalam mesej WhatsApp; muat 390px & mod cetak.
- [ ] [P] Pemilik isi akaun bank sebenar + upload QR DuitNow, dan uji bayar RM sebenar dari telefon.

## AC-3 Kad QR
- [x] [T] 6 tema + kad ringkas (Asas). QR setiap tema boleh di-scan (dinyahkod OpenCV).
- [x] [T] PNG A6 = 1240×1753, A4 = 2480 lebar (300dpi), dengan font sebenar.
- [ ] [P] Kad dicetak dan di-scan dengan telefon membuka `/u/[slug]` production.

## AC-4 Tetamu upload
- [x] [T] Pilih gambar + nama + caption, kemudian "Terima kasih". Saiz fail dalam ZIP = asal (kualiti asal).
- [x] [T] Had kuota, video (Premium sahaja), saiz, upload ditutup, dan had kadar dikuatkuasakan di server.
- [x] [T] Tiada scroll mendatar pada 360px.
- [ ] [P] Upload dari iPhone (HEIC) dan Android berjaya di production.

## AC-5 Galeri, ZIP, slaid
- [x] [T] PIN salah ditolak (5 cubaan / 15 minit). PIN betul membuka galeri dengan caption + nama.
- [x] [T] ZIP sah (`unzip -t`) + `caption-ucapan.csv`. Tanpa PIN = 401.
- [x] [T] Slaid hanya gambar dipilih (maks 50, Premium).
- [ ] [P] ZIP besar (> 100 gambar) berjaya dimuat turun di production.

## AC-5b Privasi
- [x] [T] Admin ditolak buka galeri tanpa kebenaran tuan rumah; selepas dibenarkan, akses direkod dan dipapar kepada tuan rumah.
- [x] [T] Tarik balik kebenaran → kuki admin serta-merta tidak sah.
- [x] [T] Tuan rumah boleh padam gambar; "Kunci galeri" memaksa PIN semula.
- [ ] [P] Diuji di production dari telefon.

## AC-5c Leads & sumber pelawat
- [x] [T] Landing: lawatan dikira sekali setiap sesi ikut `?dari=`; hantar borang → lead disimpan (telefon dinormalkan, sumber) dan WhatsApp masih dibuka.
- [x] [T] `/api/lead` dari Origin asing ditolak 403; perangkap bot (`laman`) ditolak; had 5/jam/IP.
- [x] [T] Admin: banner lead baharu, kad H-n + sumber, follow up WhatsApp, status & nota disimpan, "Cipta tempahan" isi borang dari lead.
- [x] [T] SQL: anon tiada akses `lead`/`lawatan_harian`/`tambah_lawatan`; bukan admin 0 baris; admin tidak boleh insert terus.
- [ ] [P] Env `ASAL_LANDING` = URL blog sebenar; XML baharu diupload ke Blogger; lead pertama dari telefon.

## AC-6 Keselamatan
- [x] [P] RLS aktif 5/5 jadual. anon/authenticated tidak boleh panggil `simpan_gambar` / `semak_had_kadar`.
- [x] [T] Kunci rahsia tiada dalam bundle pelayar.
- [x] [P] Env Vercel ditetapkan; tiada rahsia dalam repo (`git grep`).
