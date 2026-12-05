# Video penerangan Guest's POV

**`guests-pov-explainer-9x16.mp4`**: 1080×1920 (9:16), 30 saat, 30fps, H.264 + AAC, ±3.3MB.
Sesuai untuk WhatsApp Status, Instagram Reels/Story, TikTok dan Facebook Reels.
Suara latar: ElevenLabs (Jessica), fail `suara-elevenlabs.mp3`. Muzik latar disintesis sendiri (`jana-muzik.py`), bebas hak cipta,
dan diperlahankan automatik semasa suara bercakap.

## Babak (disegerakkan dengan suara)
| Masa | Suara | Skrin |
|---|---|---|
| 0–3.6s | Psst… Tetamu anda semua ada kamera padu, tau. | Hook "Psst…" |
| 3.6–7.1s | Tapi gambar tu… tenggelam dalam group WhatsApp. | Group WhatsApp |
| 7.1–12s | Sebab tu ada Guest's P-O-V. Photobook digital, oleh tetamu. | Logo |
| 12–14.4s | Satu, letak QR di majlis. | Langkah 1 |
| 14.4–17.8s | Dua, tetamu scan, upload, tulis ucapan. | Langkah 2 |
| 17.8–20.8s | Tiga, semua masuk galeri peribadi anda. | Langkah 3 |
| 20.8–24.7s | Tak perlu app, gambar kualiti asal, privasi terjamin. | Cip muncul ikut sebutan |
| 24.7–30s | Mula sepuluh ringgit je! Tempah sekarang. Satu QR, ratusan kenangan. | Harga RM10 + CTA |

## Tukar suara
Ganti `suara-elevenlabs.mp3` (nama sama, ±30s), kemudian kemas kini jadual `SAUH` dalam `jana-video.mjs`
(masa setiap ayat bermula; cari dengan `ffmpeg -i suara-elevenlabs.mp3 -af silencedetect=noise=-38dB:d=0.12 -f null -`).
Masa cip kelebihan: `MASA_CIP` dalam `explainer.html`. Padam fail suara = video muzik sahaja.

termurah sahaja, untuk tarik klik) · QR siap hari yang sama · Tempah sekarang · WhatsApp 011-3689 8377 |

## Tukar teks / harga / nombor
Edit `explainer.html` (teks dalam HTML; masa babak dalam fungsi `render(t)`), kemudian jana semula
(dari folder `guests-pov/` supaya Playwright tersedia):

```bash
PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium node ../landing/guests-pov/video/jana-video.mjs
```

Perlu `ffmpeg`, `python3` + `numpy`. Logo & ilustrasi diambil terus dari `../index.html`.
Kalau mahu muzik trending sendiri: import MP4 ke CapCut/Instagram, kemudian ganti audio.
