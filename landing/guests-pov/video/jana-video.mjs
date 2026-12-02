// Jana video penerangan Guest's POV (1080×1920, 30fps) daripada explainer.html.
// Guna (dari folder guests-pov/ supaya Playwright tersedia):
//   node ../landing/guests-pov/video/jana-video.mjs
// Perlu: ffmpeg, python3 + numpy. Jika versi Playwright berbeza dengan pelayar terpasang,
// tetapkan PLAYWRIGHT_EXECUTABLE_PATH.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SINI = dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const SAAT = 30;
const BINGKAI = join(SINI, ".bingkai");
const MUZIK = join(SINI, ".muzik.wav");
const HASIL = join(SINI, "guests-pov-explainer-9x16.mp4");

// Guna semula simbol SVG (logo, ilustrasi, ikon WhatsApp) daripada landing page — satu sumber.
const landing = readFileSync(join(SINI, "..", "index.html"), "utf8");
const simbol = landing.match(/<svg width="0" height="0"[\s\S]*?<\/svg>\n/)?.[0];
if (!simbol) throw new Error("Simbol SVG landing page tidak dijumpai");
const html = readFileSync(join(SINI, "explainer.html"), "utf8").replace("<!--SIMBOL-->", simbol);

rmSync(BINGKAI, { recursive: true, force: true });
mkdirSync(BINGKAI, { recursive: true });

const b = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.setContent(html, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
const jumlah = FPS * SAAT;
for (let i = 0; i < jumlah; i++) {
  await p.evaluate((t) => window.render(t), i / FPS);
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
    "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p", "-profile:v", "high",
    "-c:a", "aac", "-b:a", "160k",
    "-shortest", "-movflags", "+faststart",
    HASIL,
  ],
  { stdio: "inherit" },
);
rmSync(BINGKAI, { recursive: true, force: true });
rmSync(MUZIK, { force: true });
console.log(`Siap: ${HASIL}`);
