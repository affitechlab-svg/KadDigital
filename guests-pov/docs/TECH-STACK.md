# Teknologi — Guest's POV

Sama dengan KadDigital (`../DEV HANDOFF DOCS/02-TECH-STACK.md`) supaya mudah diselenggara, kecuali yang ditanda.

```
next@15.x  react@19.x  typescript@5.x (strict)  tailwindcss@4.x
@supabase/supabase-js@2.x  @supabase/ssr@0.5.x
zod@3.x  nanoid@5.x
qrcode@1.x            ← BAHARU (diluluskan pemilik 2026-12-01): jana modul QR
vitest@2.x  @playwright/test@1.x  (dev)
```

Tidak digunakan (berbanding KadDigital): framer-motion, react-hook-form, sharp, culori, resend.

Peraturan:
- Tambah pakej baharu hanya dengan kelulusan pemilik, dan catat di sini.
- ZIP ditulis sendiri (`lib/util/zip.ts`, mod store), jadi tiada pakej ZIP.
- PNG kad dijana di pelayar (SVG → kanvas, font Google dibenamkan), jadi tiada pemprosesan imej di server.
- Pelabuhan dev: 3100 (KadDigital guna 3000).
