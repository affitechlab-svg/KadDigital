# Templat Blogger — Guest's POV

`guests-pov-blogger.xml` ialah landing page Guest's POV dalam format tema Blogger.

## Cara pasang di Blogspot
1. Log masuk ke Blogger dan pilih blog anda (atau cipta blog baharu).
2. Pergi ke **Tema**.
3. Tekan anak panah **▾** di sebelah butang **Sesuaikan**, kemudian pilih **Sandarkan** untuk simpan tema lama (pilihan, tapi digalakkan).
4. Tekan **▾** sekali lagi, kemudian **Pulihkan**, dan pilih fail `guests-pov-blogger.xml`.
5. Buka blog anda. Landing page terus dipaparkan.

## Tukar gambar ilustrasi kepada gambar sebenar
1. Upload gambar (contoh: dalam satu catatan Blogger, atau Google Photos) dan salin URL gambar.
2. Di Blogger: **Tema → ▾ → Edit HTML**, cari baris:
   `var GAMBAR = { pelamin: "", selfie: "", keluarga: "", kek: "" };`
3. Tampal URL dalam tanda petik, contoh: `pelamin: "https://blogger.googleusercontent.com/....jpg"`.
4. Simpan. Slot yang kosong kekal guna ilustrasi.

## Nota
- Fail XML ini **dijana automatik** daripada `../index.html`. Kalau landing page HTML diubah, jana semula:
  `python3 landing/guests-pov/blogger/jana-xml.py`
- Nombor WhatsApp tempahan: `601136898377` (pemboleh ubah `NOMBOR_WA` dalam Edit HTML).
- Blogger memerlukan satu seksyen catatan blog; ia wujud dalam templat tetapi disembunyikan.
