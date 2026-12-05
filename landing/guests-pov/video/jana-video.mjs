// Jana video penerangan Guest's POV (1080×1920, 30fps) daripada explainer.html.
// Guna (dari folder guests-pov/ supaya Playwright tersedia):
//   node ../landing/guests-pov/video/jana-video.mjs
// Perlu: ffmpeg, python3 + numpy. Jika versi Playwright berbeza dengan pelayar terpasang,
// tetapkan PLAYWRIGHT_EXECUTABLE_PATH.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SINI = dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const SAAT = 30;
const BINGKAI = join(SINI, ".bingkai");
const MUZIK = join(SINI, ".muzik.wav");
const HASIL = join(SINI, "guests-pov-explainer-9x16.mp4");
const SUARA = join(SINI, "suara-elevenlabs.mp3");

// Peta masa suara -> masa animasi asal (explainer.html). Setiap sauh = [saat dalam suara, saat dalam animasi].
// Babak bertukar sejurus sebelum ayatnya bermula (masa dikesan dengan ffmpeg silencedetect).
// Tukar suara = kemas kini sauh ini. Tanpa fail suara, animasi berjalan pada masa asal.
const SAUH = existsSync(SUARA)
  ? [
      [0, 0],        // "Psst... Tetamu anda semua ada kamera padu, tau."
      [3.6, 4],      // "Tapi gambar tu... tenggelam dalam group WhatsApp."
      [7.1, 8],      // "Sebab tu ada Guest's P-O-V. Photobook digital, oleh tetamu."
      [12.0, 11],    // "Satu, letak QR di majlis."
      [14.45, 14.4], // "Dua, tetamu scan, upload, tulis ucapan."
      [17.85, 17.8], // "Tiga, semua masuk galeri peribadi anda."
      [20.85, 21],   // "Tak perlu app, gambar kualiti asal, privasi terjamin."
      [24.75, 25],   // "Mula sepuluh ringgit je! Tempah sekarang. Satu QR, ratusan kenangan."
      [30, 30],
    ]
  : [[0, 0], [30, 30]];
const peta = (t) => {
  for (let i = 1; i < SAUH.length; i++) {
    const [s0, a0] = SAUH[i - 1];
    const [s1, a1] = SAUH[i];
    if (t <= s1) return a0 + ((t - s0) / (s1 - s0)) * (a1 - a0);
  }
  return SAUH[SAUH.length - 1][1];
};

// Guna semula simbol SVG (logo, ilustrasi, ikon WhatsApp) daripada landing page — satu sumber.
const landing = readFileSync(join(SINI, "..", "index.html"), "utf8");
const simbol = landing.match(/<svg width="0" height="0"[\s\S]*?<\/svg>\n/)?.[0];
if (!simbol) throw new Error("Simbol SVG landing page tidak dijumpai");
// Gambar sebenar: FOTO:nama -> data URI dari ../gambar/nama.jpg
const html = readFileSync(join(SINI, "explainer.html"), "utf8")
  .replace("<!--SIMBOL-->", simbol)
  .replace(/FOTO:([a-z]+)/g, (_, n) =>
    "data:image/jpeg;base64," + readFileSync(join(SINI, "..", "gambar", `${n}.jpg`)).toString("base64"));

rmSync(BINGKAI, { recursive: true, force: true });
mkdirSync(BINGKAI, { recursive: true });

const b = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.setContent(html, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
const jumlah = FPS * SAAT;
for (let i = 0; i < jumlah; i++) {
  await p.evaluate((t) => window.render(t), peta(i / FPS));
  await p.screenshot({ path: join(BINGKAI, `${String(i).padStart(4, "0")}.jpg`), type: "jpeg", quality: 92 });
  if (i % 150 === 0) console.log(`bingkai ${i}/${jumlah}`);
}
await b.close();

execFileSync("python3", [join(SINI, "jana-muzik.py"), MUZIK, String(SAAT)], { stdio: "inherit" });
execFileSync(
  "ffmpeg",
  [
    "-y", "-loglevel", "error",
    "-framerate", String(FPS), "-i", join(BINGKAI, "%04d.jpg"),
    "-i", MUZIK,
    ...(existsSync(SUARA)
      ? [
          "-i", SUARA,
          // Suara dinormalkan; muzik diperlahankan automatik (sidechain) bila suara bercakap.
          "-filter_complex",
          "[2:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11,apad,asplit=2[v1][v2];" +
            "[1:a]aresample=48000,volume=0.55[m];" +
            "[m][v1]sidechaincompress=threshold=0.02:ratio=10:attack=20:release=400[md];" +
            "[md][v2]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.84:level=false[a]",
          "-map", "0:v", "-map", "[a]",
        ]
      : []),
    "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p", "-profile:v", "high",
    "-c:a", "aac", "-b:a", "192k",
    "-shortest", "-movflags", "+faststart",
    HASIL,
  ],
  { stdio: "inherit" },
);
rmSync(BINGKAI, { recursive: true, force: true });
rmSync(MUZIK, { force: true });
console.log(`Siap: ${HASIL}`);
