# Video konten 10s: "Jurugambar tangkap 1 sudut, tetamu tangkap SEMUA" (9:16)

Hasil: `guests-pov-sudut-9x16.mp4` (1080×1920, 30fps, 10.0s, H.264 + AAC, ±5.4MB). Untuk Reels / TikTok / WhatsApp Status.

## Babak
| Masa | Visual | Teks / suara |
|---|---|---|
| 0–2.9s | Zum perlahan dari gambar penuh ke jurugambar & pelamin, denyar kamera 2.15s | "Jurugambar tangkap 1 sudut 📸" |
| 2.9–5.6s | Kamera masuk ke 3 skrin telefon tetamu: nenek terharu, si kecil menari, geng selfie | "Tetamu tangkap SEMUA 📱" + cip REC |
| 5.5–10s | 6 gambar sebenar terbang masuk ke photobook dalam telefon, halaman dibuka satu demi satu | Logo Guest's POV, "Satu QR. Semua kenangan.", "Dari RM10 · Tempah sekarang" |

Gambar asas: `rujukan.jpg` (gambar AI pemilik, 941×1672). Penutup guna `../../gambar/*.jpg`.
Tiada klip video AI: akaun ElevenLabs pelan percuma tidak boleh jana video, jadi gambar dianimasikan sendiri.

## Suara (ElevenLabs, model `eleven_v4`)
Skrip: `[warm, gentle] Jurugambar tangkap satu sudut... [softly, smiling] tetamu tangkap semuanya. [bright] Guest's P-O-V. Satu QR, semua kenangan.`

| Fail | Suara (voice_id) | Panjang |
|---|---|---|
| `suara.mp3` (dipakai) = `suara-aisyah-lifestyle-2.mp3` | Aisyah – Warm, Relaxed Lifestyle Creator (`XHHq0T7TrxYsw8u6d5SL`) | 9.2s |
| `suara-aisyah-lifestyle-1.mp3` | Aisyah – Warm, Relaxed Lifestyle Creator | 9.4s |
| `suara-aisyah-luxury-1.mp3` | Aisyah – Calm Luxury Advertiser (`G39hcPYhS9Z35hGmF90i`) | 10.4s |
| `suara-aisyah-luxury-2.mp3` | Aisyah – Calm Luxury Advertiser | 10.1s |
| `suara-jessica.mp3` | Jessica (`cgSgspJ2msm6clMCkdW9`) | 9.0s |

Suara dipotong dua di `POTONG` (antara "semuanya." dan "Guest's"): bahagian 1 bermula 0.3s, bahagian 2 bermula 5.4s
(tepat bila logo muncul). Muzik (`muzik-lembut.py`, piano + pad, disintesis sendiri) diperlahankan automatik di bawah suara.

## Jana semula
```bash
cd guests-pov
PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium node ../landing/guests-pov/video/konten-sudut/jana.mjs
```
Tukar suara: tambah `SUARA=suara-aisyah-luxury-2.mp3 POTONG=5.5 HASIL=nama.mp4` (POTONG ikut masa perkataan
"Guest's" dalam take itu; luxury-1 = 5.75, luxury-2 = 5.5, lifestyle-1 = 5.2, jessica = 4.9).
