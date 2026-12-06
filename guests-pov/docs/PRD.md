# PRD ringkas — Guest's POV
(Gabungan 01-PRD, 03-Sitemap dan 05-User Flows, dipadatkan.)

## 1. Nama & tujuan
**Guest's POV — Digital photobook, by guest.** Kod QR untuk majlis: tetamu scan, upload gambar + caption/ucapan,
dan semuanya terkumpul dalam galeri peribadi tuan rumah. Menyelesaikan masalah gambar tetamu bersepah di
WhatsApp/telefon dan tidak sampai kepada tuan rumah.

## 2. Pengguna & peranan
| Peranan | Akses | Boleh |
|---|---|---|
| Admin (pemilik) | log masuk e-mel | urus tempahan, sahkan bayaran, studio kad QR, hantar WhatsApp, buka galeri **hanya jika tuan rumah benarkan** (direkod), tamatkan tempoh |
| Customer (tuan rumah) | link rahsia + PIN | reka & muat turun kad QR, lihat galeri, sembunyi/padam gambar, pilih slaid, muat turun ZIP, kunci galeri, benarkan/tarik balik bantuan admin |
| Tetamu | scan QR (awam) | upload gambar/video (ikut pakej) + nama + caption |

## 3. Pakej (harga dari jadual `pakej`; dikemas kini 2026-12-04)
| | Mini RM10 | Asas RM39 | Popular RM69 ⭐ | Premium RM89 |
|---|---|---|---|---|
| Had gambar | 50 | 200 | 500 | tanpa had |
| Video pendek (±15s, maks 40MB) | – | – | 50 | 100 |
| Simpan (selepas upload tutup) | 7 hari | 1 bulan | 3 bulan | 6 bulan |
| Kad QR digital ikut tema (cetak sendiri) | ✓ | ✓ | ✓ | ✓ |

Slaid skrin dewan dan kad cetak fizikal **tidak lagi** ditawarkan (kod slaid kekal tetapi tidak aktif: `slaid_maks = 0`).
Upload ditutup 7 hari selepas tarikh majlis. Tempoh simpanan galeri dikira **selepas upload ditutup**.

## 4. Skrin & laluan
| Laluan | Skrin |
|---|---|
| `/admin/masuk` | Log masuk admin |
| `/admin` | Senarai tempahan (tapis status, cari) + Proses tamat tempoh |
| `/admin/tempahan/baru` | Tempahan baharu (tampal mesej WhatsApp → auto isi) |
| `/admin/leads` | Leads dari borang landing page (follow up WhatsApp, status, nota, cipta tempahan, padam) + lawatan & leads ikut akaun/sumber + pautan `?dari=` setiap akaun |
| `/admin/tetapan` | Tetapan bayaran: akaun bank, QR DuitNow, pemasa QR |
| `/admin/tempahan/[id]` | Butiran, **Invois & bayaran** (hantar invois WhatsApp, lihat resit), Tandakan dibayar → PIN + mesej WhatsApp, Hantar semula |
| `/admin/tempahan/[id]/kad` | Studio kad QR (tema, warna, teks, muat turun PNG/SVG) |
| `/bayar/[token]` | Customer: invois, Online Banking (salin) / DuitNow QR (pemasa 5 min), upload resit |
| `/invois/[token]` | Invois hitam putih A4 (token bayar), selepas dibayar; Cetak / Simpan PDF |
| `/kad/[token]` | Customer muat turun kad |
| `/u/[slug]` | Tetamu upload (mobile) |
| `/g/[token]` | Galeri (PIN) |
| `/s/[token]` | Slaid skrin dewan (Premium) |

Landing page jualan berasingan: Blogger (`../landing/guests-pov/`). Landing menghantar kiraan lawatan (`POST /api/lawatan`,
tanpa data peribadi) dan lead bila borang dihantar (`POST /api/lead`), hanya dari Origin dalam env `ASAL_LANDING`.
Pelawat yang hanya melihat **tidak** dikenal pasti (PDPA); hanya yang isi borang sendiri menjadi lead.

## 5. Aliran utama
1. Customer tempah di landing page, dan mesej tempahan masuk ke WhatsApp pemilik.
2. Admin tampal mesej, simpan tempahan, tekan **Hantar invois via WhatsApp** (harga, bank, link halaman bayaran).
   Customer bayar (Online Banking / DuitNow QR) dan upload resit di `/bayar/[token]`.
   Admin semak wang masuk, kemudian **Tandakan dibayar**. Sistem jana link upload, link galeri dan PIN.
   (Pemasa QR hanya menyembunyikan QR di halaman; QR DuitNow statik tidak dibatalkan di bank.)
3. Admin tekan **Hantar via WhatsApp**: customer terima link kad, link upload, galeri, PIN dan **link invois**
   (no invois `INV-YYYY-NNNN` diberi automatik semasa disahkan dibayar; simpan untuk rekod/cukai).
4. Admin/customer pilih tema kad dan cetak kad meja A6 / standee A4.
5. Hari majlis: tetamu scan, pilih gambar, tulis nama + caption, hantar.
6. Customer buka galeri dengan PIN, pilih slaid, muat turun ZIP.
7. Selepas tempoh simpanan: admin **Proses tamat tempoh** (fail dipadam).

## 6. Tangguh (JANGAN bina tanpa arahan pemilik)
- Bayaran online automatik (ToyyibPay)
- Cron tamat tempoh automatik
- Tukar HEIC di server / pemampatan server
- Domain sendiri (dibuat pada fasa G7, bukan dalam kod)
- Paparan langsung (live wall) selain slaid
