// Jana video konten 10s "Jurugambar 1 sudut, tetamu tangkap semua" (1080×1920, 30fps) daripada sudut.html.
// Guna (dari folder guests-pov/ supaya Playwright tersedia):
//   PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium node ../landing/guests-pov/video/konten-sudut/jana.mjs
// Tukar suara: SUARA=suara-aisyah-luxury-1.mp3 node ... (lalai suara.mp3). Perlu ffmpeg, python3 + numpy.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SINI = dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const SAAT = 10;
const BINGKAI = join(SINI, ".bingkai");
const MUZIK = join(SINI, ".muzik.wav");
const SUARA = join(SINI, process.env.SUARA || "suara.mp3");
const HASIL = join(SINI, process.env.HASIL || "guests-pov-sudut-9x16.mp4");

// Suara dipotong dua supaya jenama keluar tepat bila photobook muncul:
//   bahagian 1 ("Jurugambar… tetamu tangkap semuanya.") bermula pada MULA_1,
//   bahagian 2 ("Guest's P-O-V. Satu QR, semua kenangan.") bermula pada MULA_2.
// POTONG = saat dalam fail suara di antara "semuanya." dan "Guest's" (dari masa perkataan ElevenLabs).
const POTONG = Number(process.env.POTONG || 4.85);
const MULA_1 = 0.3;
const MULA_2 = 5.4;

const landing = readFileSync(join(SINI, "..", "..", "index.html"), "utf8");
const simbol = landing.match(/<svg width="0" height="0"[\s\S]*?<\/svg>\n/)?.[0];
if (!simbol) throw new Error("Simbol SVG landing page tidak dijumpai");
const foto = (n) =>
  n === "rujukan" ? join(SINI, "rujukan.jpg") : join(SINI, "..", "..", "gambar", `${n}.jpg`);
const html = readFileSync(join(SINI, "sudut.html"), "utf8")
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

execFileSync("python3", [join(SINI, "muzik-lembut.py"), MUZIK, String(SAAT)], { stdio: "inherit" });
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
          "[2:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11,asplit=2[s1][s2];" +
            `[s1]atrim=0:${POTONG},asetpts=PTS-STARTPTS,adelay=${ms(MULA_1)}:all=1[a1];` +
            `[s2]atrim=${POTONG},asetpts=PTS-STARTPTS,adelay=${ms(MULA_2)}:all=1[a2];` +
            "[a1][a2]amix=inputs=2:duration=longest:normalize=0,apad,asplit=2[v1][v2];" +
            "[1:a]aresample=48000,volume=0.6[m];" +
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
