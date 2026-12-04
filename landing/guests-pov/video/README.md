# Video penerangan Guest's POV

**`guests-pov-explainer-9x16.mp4`**: 1080×1920 (9:16), 30 saat, 30fps, H.264 + AAC, ±3.3MB.
Sesuai untuk WhatsApp Status, Instagram Reels/Story, TikTok dan Facebook Reels.
Muzik latar disintesis sendiri (`jana-muzik.py`), jadi **bebas hak cipta**.

## Babak
| Masa | Isi |
|---|---|
| 0–4s | Psst… tetamu anda ada kamera telefon yang padu tau 📱 |
| 4–8s | Tapi gambar tu… tenggelam dalam group WhatsApp 😩 |
| 8–11s | Logo guest's pov · Digital photobook, by guest |
| 11–21s | 1 Letak kod QR · 2 Tetamu scan, upload & tulis caption · 3 Semua masuk galeri peribadi (PIN) |
| 21–25s | Kenapa tuan rumah suka: 6 kelebihan |
| 25–30s | Mula RM10 sahaja (pakej termurah sahaja, untuk tarik klik) · QR siap hari yang sama · Tempah sekarang · WhatsApp 011-3689 8377 |

## Tukar teks / harga / nombor
Edit `explainer.html` (teks dalam HTML; masa babak dalam fungsi `render(t)`), kemudian jana semula
(dari folder `guests-pov/` supaya Playwright tersedia):

```bash
node ../landing/guests-pov/video/jana-video.mjs
```

Perlu `ffmpeg`, `python3` + `numpy`. Logo & ilustrasi diambil terus dari `../index.html`.
Kalau mahu muzik trending sendiri: import MP4 ke CapCut/Instagram, kemudian ganti audio.
