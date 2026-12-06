# Templat Blogger — Guest's POV

| Fail | Guna |
|---|---|
| `guests-pov-blogger.xml` | Landing page penuh Guest's POV (tema Blogger) |
| `ujian-blogger-minimum.xml` | Templat kecil untuk **uji** sama ada upload tema ke Blogger berfungsi |

Kedua-dua fail ialah teks ASCII tulen (emoji ditulis sebagai kod), supaya tidak rosak walaupun
dimuat turun di telefon.

## Cara A — Upload fail (paling mudah, guna KOMPUTER)
1. Log masuk Blogger dan pilih blog anda.
2. **Tema** → tekan anak panah **▾** di sebelah butang **Sesuaikan** → **Sandarkan** (simpan tema lama, digalakkan).
3. **▾** sekali lagi → **Pulihkan** → pilih `guests-pov-blogger.xml` → tunggu sehingga siap.

## Cara B — Tampal kod (jika Cara A gagal "Could not upload theme")
1. Buka `guests-pov-blogger.xml` dengan Notepad / TextEdit / mana-mana editor teks, **pilih semua** dan **salin**.
2. Blogger → **Tema** → **▾** → **Edit HTML**.
3. Klik dalam kotak kod → pilih semua (Ctrl+A) → padam → **tampal** kod tadi.
4. Tekan ikon **Simpan** (💾).
5. Jika ada masalah, cara ini memaparkan **mesej ralat yang tepat** (nombor baris & sebab).
   Ambil tangkapan skrin mesej itu dan hantar kepada developer.

## Jika masih gagal — semak langkah demi langkah
1. **Nama fail** mesti berakhir dengan `.xml` (bukan `.xml.txt` atau `.txt`). Telefon kadang-kadang
   menambah `.txt` semasa muat turun. Namakan semula jika perlu.
2. **Uji dengan `ujian-blogger-minimum.xml`** dahulu (Cara A):
   - Jika fail ujian **berjaya**, upload tema berfungsi. Upload semula `guests-pov-blogger.xml`
     atau guna Cara B.
   - Jika fail ujian pun **gagal**, masalahnya pada cara upload (biasanya telefon), bukan pada templat.
     Guna **komputer**, atau dalam Chrome telefon pilih **⋮ → Laman desktop (Desktop site)** dan cuba semula.
3. Pastikan anda log masuk sebagai **pentadbir (Admin)** blog tersebut.

## Gambar
Gambar dalam folder `../gambar/` (`pelamin`, `selfie`, `keluarga`, `reunion`, `walkway`, `lepak`) **dibenam terus**
dalam XML semasa dijana (dikecilkan ke 760px), jadi tak perlu upload gambar berasingan ke Blogger.
Untuk tukar gambar: ganti fail `.jpg` dalam `../gambar/` (nama sama), kemudian jana semula XML.
Saiz XML ±670KB. Kalau Blogger menolak kerana terlalu besar, kecilkan gambar dalam `jana-xml.py` (760 → 600).

## Jejak akaun & leads
Landing page mengira lawatan ikut akaun dan menyimpan lead bila borang dihantar (lihat admin **📇 Leads**).
Guna pautan khas setiap akaun di bio/post, contohnya `https://BLOG-ANDA.blogspot.com/?dari=tiktok`, `?dari=ig`,
`?dari=fb`, `?dari=wa-status`. Pautan sedia salin ada di `/admin/leads`. URL blog mesti ditetapkan dalam env
Vercel `ASAL_LANDING` (cth `https://BLOG-ANDA.blogspot.com`), jika tidak lead ditolak.

## Nota developer
- `guests-pov-blogger.xml` **dijana automatik** daripada `../index.html`:
  `python3 landing/guests-pov/blogger/jana-xml.py` (skrip gagal jika hasil mengandungi aksara bukan-ASCII).
- Nombor WhatsApp tempahan: `601136898377` (pemboleh ubah `NOMBOR_WA`).
- Blogger memerlukan satu seksyen catatan blog (`Blog1`). Ia ada dalam templat tetapi disembunyikan.
