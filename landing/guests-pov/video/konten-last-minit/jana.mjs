// Jana video konten 17s "Majlis lagi 2 hari, photographer belum ada? Psst… hack jimat" (1080×1920, 30fps).
// Guna (dari folder guests-pov/ supaya Playwright tersedia):
//   PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium node ../landing/guests-pov/video/konten-last-minit/jana.mjs
// Perlu ffmpeg, python3 + numpy. Masa babak dalam last-minit.html ikut masa perkataan suara.mp3 (+MULA).
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SINI = dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const SAAT = 17;
const BINGKAI = join(SINI, ".bingkai");
const MUZIK = join(SINI, ".muzik.wav");
const SUARA = join(SINI, process.env.SUARA || "suara.mp3");
const HASIL = join(SINI, process.env.HASIL || "guests-pov-last-minit-9x16.mp4");

// Suara bermula pada MULA saat (masa babak dalam HTML = masa perkataan + MULA).
const MULA = 0.2;

const landing = readFileSync(join(SINI, "..", "..", "index.html"), "utf8");
const simbol = landing.match(/<svg width="0" height="0"[\s\S]*?<\/svg>\n/)?.[0];
if (!simbol) throw new Error("Simbol SVG landing page tidak dijumpai");
const foto = (n) => join(SINI, "..", "..", "gambar", `${n}.jpg`);
const html = readFileSync(join(SINI, "last-minit.html"), "utf8")
  .replace("<!--SIMBOL-->", simbol)
  .replace(/FOTO:([a-z]+)/g, (_, n) => "data:image/jpeg;base64," + readFileSync(foto(n)).toString("base64"));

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
  if (i % 60 === 0) console.log(`bingkai ${i}/${jumlah}`);
}
await b.close();

execFileSync("python3", [join(SINI, "..", "jana-muzik.py"), MUZIK, String(SAAT)], { stdio: "inherit" });
const ms = (s) => Math.round(s * 1000);
execFileSync(
  "ffmpeg",
  [
    "-y", "-loglevel", "error",
    "-framerate", String(FPS), "-i", join(BINGKAI, "%04d.jpg"),
    "-i", MUZIK,
    ...(existsSync(SUARA)
      ? [
          "-i", SUARA,
          "-filter_complex",
          "[2:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11," +
            `adelay=${ms(MULA)}:all=1,apad,asplit=2[v1][v2];` +
            "[1:a]aresample=48000,volume=0.5[m];" +
            "[m][v1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[md];" +
            "[md][v2]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.84:level=false[a]",
          "-map", "0:v", "-map", "[a]",
        ]
      : []),
    "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-profile:v", "high",
    "-c:a", "aac", "-b:a", "192k",
    "-t", String(SAAT), "-movflags", "+faststart",
    HASIL,
  ],
  { stdio: "inherit" },
);
rmSync(BINGKAI, { recursive: true, force: true });
rmSync(MUZIK, { force: true });
console.log(`Siap: ${HASIL}`);
