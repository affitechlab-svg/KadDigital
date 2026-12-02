# Prompt Pack — Guest's POV
Disesuaikan daripada *Vibe Coding 101 Prompt Pack (LearnAI.my)* untuk sistem ini.
Salin teks dalam kotak dan tampal ke Claude **satu demi satu**. Bahagian `[…]` = isi sendiri.

## 0. Kotak Idea (sudah diisi)
```
NAMA SISTEM    : Guest's POV — "Digital photobook, by guest"
UNTUK SIAPA    : Tuan rumah majlis (kahwin, aqiqah, korporat…) yang beli; tetamu yang upload
MASALAH        : Gambar & ucapan tetamu bersepah di WhatsApp/telefon, tak sampai kepada tuan rumah
PENGGUNA BOLEH : Admin urus tempahan & jana kad QR bertema; tetamu scan & upload gambar + caption;
                 tuan rumah buka galeri (PIN), pilih slaid, muat turun ZIP
PERANAN        : Admin (pemilik) · Customer/tuan rumah (link + PIN) · Tetamu (scan QR, tanpa akaun)
GAYA/WARNA     : Ceria & mesra — coral #ff6f61, plum #3d2352, pastel; font Fredoka/Nunito/Caveat
```

## Status fasa (ikut prompt pack)
| Fasa pack | Untuk Guest's POV | Status |
|---|---|---|
| 1 Planning (1.1, 1.2) | `docs/PRD.md` | ✅ |
| 2 Design (2.1, 2.2) | Landing page + skrin app (dibina terus, diuji dengan screenshot) | ✅ |
| 3 Dokumentasi (3.1, 3.2) | `CLAUDE.md`, `docs/PRD.md`, `docs/TECH-STACK.md`, `docs/DATA-MODEL.md`, `docs/ACCEPTANCE-CRITERIA.md`, `docs/BUILD-PHASES.md` | ✅ |
| 4.0 Auto-log | `CLAUDE.md` + `WORK-LOG.md` + `PROGRESS.md` | ✅ |
| 4.1–4.4 Bina & uji LOCAL + rahsia | G0–G5 (`pnpm test:aliran`, `.gitignore`, `.env.example`) | ✅ |
| 4.5 GitHub | repo `KadDigital`, folder `guests-pov/` | ✅ |
| 4.8 Supabase | projek Singapura, migrasi 0001–0006 | ✅ (dibuat lebih awal; sesuai kerana tiada data dummy di production) |
| 4.6 Vercel LIVE | G6 | ⬜ **seterusnya** |
| — Akaun admin + ujian sebenar | G7 | ⬜ |
| 4.7 Domain | G8 (pilihan) | ⬜ |

---

## Prompt 0 — Sambung sesi (guna SETIAP kali buka sesi baharu)
```
Projek Guest's POV dalam folder guests-pov/. Sebelum teruskan:
1. Baca guests-pov/CLAUDE.md, guests-pov/PROGRESS.md dan 5 entri terakhir guests-pov/WORK-LOG.md SAHAJA.
2. Ringkaskan: apa dah siap, apa fasa seterusnya.
3. Tunggu arahan saya sebelum bina apa-apa.
```

## Prompt G6 — Naik LIVE di Vercel (seterusnya)
Sediakan dulu: akaun Vercel + token (vercel.com/account/settings/tokens).
```
Teruskan fasa G6 (docs/BUILD-PHASES.md): deploy guests-pov/ ke Vercel.
1. Minta token Vercel melalui borang selamat (jangan dalam chat).
2. Deploy projek "guests-pov", set Environment Variables production
   (Supabase URL/kunci, RAHSIA_APP, NEXT_PUBLIC_URL_APP = URL Vercel), deploy semula --prod.
3. Kemas kini site_url Auth Supabase kepada URL Vercel.
4. Semak: /admin/masuk 200, /admin tanpa sesi -> /admin/masuk.
5. Beri saya link & terangkan apa saya kena klik sendiri. Update log.
```

## Prompt G7 — Akaun admin + ujian majlis sebenar
```
Teruskan G7. Saya dah cipta pengguna di Supabase (Authentication -> Add user) dengan e-mel: [E-MEL ADMIN].
1. Jadikan pengguna itu admin (jadual profil).
2. Beri saya senarai semak ujian AC [P] dalam docs/ACCEPTANCE-CRITERIA.md, satu demi satu,
   untuk saya buat di telefon: log masuk -> tempahan ujian -> dibayar -> cetak/scan QR -> upload ->
   galeri PIN -> ZIP.
3. Saya akan lapor hasil setiap langkah; betulkan jika ada masalah. Update log & tanda AC.
```

## Prompt G8 — Sambung domain (pilihan)
```
Teruskan G8. Saya ada domain: [namadomain.com]. Saya nak app di [app.namadomain.com].
Guide saya sambung ke Vercel, termasuk setting DNS yang saya kena ubah & di mana (registrar: [nama registrar]).
Lepas itu tukar NEXT_PUBLIC_URL_APP & site_url, deploy semula, dan ingatkan saya jana semula kad QR.
Terangkan macam saya tak pernah buat.
```

---

## Tips jimat token Claude
1. **Satu prompt = satu fasa/tugas.** Jangan gabung "deploy + domain + tukar warna" dalam satu mesej.
2. Mula sesi dengan **Prompt 0**. Claude hanya baca 3 fail kecil, bukan seluruh projek.
3. Bagi maklumat **tepat**: nama skrin, teks sebenar, screenshot. Elak "betulkan semua yang pelik".
4. Ubah ayat landing page? Senaraikan **semua** perubahan dalam satu mesej (contoh: "tukar 3 ayat ini: …"),
   bukan satu-satu dalam banyak mesej.
5. Bila tersekat: tampal **mesej ralat penuh / screenshot**. Claude terus cari punca, tak perlu meneka.
6. Akhir sesi:
   ```
   Ringkaskan apa kita buat sesi ini, update guests-pov/WORK-LOG.md & PROGRESS.md,
   dan cadang apa patut tambah dalam guests-pov/CLAUDE.md.
   ```

## Prompt penyelamat (bila perlu)
| Situasi | Tampal |
|---|---|
| AI silap | `Tak betul lagi: [apa salah]. Cuba pendekatan lain.` |
| Terlalu banyak berubah | `Kekalkan perubahan pada [bahagian X] je, undo yang lain.` |
| Silap berulang | `Kau asyik [silap ni]. Tambah peraturan dalam guests-pov/CLAUDE.md supaya tak berulang.` |
| Ada ralat | `Ni ralat [paste/screenshot]. Cari punca sebenar, betulkan, pastikan berjaya.` |
| Tak faham | `Terangkan bahagian ni dalam bahasa mudah.` |
| Sebelum push | `Semak semua perubahan, tanda apa yang berisiko sebelum push.` |
