# Video konten 17s: "Majlis lagi 2 hari, photographer belum ada? Psst… hack jimat" (9:16)

Hasil: `guests-pov-last-minit-9x16.mp4` (1080×1920, 30fps, 17.0s, H.264 + AAC, ±2.8MB).
Sasaran: customer last minute. Video dibina sepenuhnya di sini (HTML + Playwright + ffmpeg); ElevenLabs untuk suara sahaja.

## Babak (masa = masa perkataan suara + 0.2s)
| Masa | Visual | Teks skrin |
|---|---|---|
| 0–3.9s | Kalendar "H-2" bergegar + chat WhatsApp jurugambar "Maaf, tarikh tu dah penuh 😔" + 😱 | "Majlis lagi 2 hari… photographer belum ada?" |
| 3.9–6.3s | Latar gelap, 🤫 | "Psst…" + "hack nak jimat 💸" |
| 6.3–7.9s | Logo Guest's POV besar di tengah, naik ke atas | "Digital photobook, by guest" |
| 7.9–9.5s | Kad QR + 2 telefon scan | "Tetamu scan QR 📲" |
| 9.5–12s | Galeri dalam telefon terisi 6 gambar sebenar, kiraan 0 → 128 | "Semua gambar masuk 1 galeri ✨" |
| 12–17s | Pelekat "💸 Jimat", "💕 Kenangan tetap ada" | "Dari RM10 · QR siap hari ini ⚡" |

## Suara (ElevenLabs `eleven_v4`, Aisyah – Warm, Relaxed Lifestyle Creator `XHHq0T7TrxYsw8u6d5SL`)
`[worried] Majlis lagi dua hari... photographer tak dapat lagi? [whispering] Psst... ni hack nak jimat. [bright] Guna Guest's P-O-V. Tetamu scan QR, semua gambar masuk satu galeri. [warm] Jimat, dan kenangan majlis tetap ada. Mula sepuluh ringgit je!`

- `suara.mp3` = take 2 (16.3s, dipakai). `suara-take1.mp3` = take 1 (16.8s, ganti = laras masa dalam `last-minit.html`).
- Muzik: `../jana-muzik.py` (ceria, disintesis sendiri), diperlahankan automatik di bawah suara.

## Jana semula
```bash
cd guests-pov
PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium node ../landing/guests-pov/video/konten-last-minit/jana.mjs
```
