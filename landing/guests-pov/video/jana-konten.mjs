// Penjana video konten TikTok pendek (1080×1920, 30fps) untuk folder konten-*/video.html.
// Guna (dari folder guests-pov/ supaya Playwright tersedia):
//   PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium node ../landing/guests-pov/video/jana-konten.mjs konten-harga
// Folder perlu: video.html (fungsi window.render(t) + window.KONTEN = {saat, mulaSuara, kilau}) dan suara.mp3.
// Kit dikongsi (gaya, latar bokeh, kad penutup) dari kit-konten.html. Perlu ffmpeg, python3 + numpy.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SINI = dirname(fileURLToPath(import.meta.url));
const nama = process.argv[2];
if (!nama) throw new Error("Guna: node jana-konten.mjs <folder-konten>");
const FOLDER = join(SINI, nama);
const FPS = 30;
const BINGKAI = join(FOLDER, ".bingkai");
const MUZIK = join(FOLDER, ".muzik.wav");
const SUARA = join(FOLDER, "suara.mp3");
const HASIL = join(FOLDER, `guests-pov-${nama.replace(/^konten-/, "")}-9x16.mp4`);

const landing = readFileSync(join(SINI, "..", "index.html"), "utf8");
const simbol = landing.match(/<svg width="0" height="0"[\s\S]*?<\/svg>\n/)?.[0];
if (!simbol) throw new Error("Simbol SVG landing page tidak dijumpai");
const html = readFileSync(join(FOLDER, "video.html"), "utf8")
  .replace("<!--KIT-->", readFileSync(join(SINI, "kit-konten.html"), "utf8"))
  .replace("<!--SIMBOL-->", simbol)
  .replace(/FOTO:([a-z]+)/g, (_, n) =>
    "data:image/jpeg;base64," + readFileSync(n === "rujukan" ? join(SINI, "konten-sudut", "rujukan.jpg") : join(SINI, "..", "gambar", `${n}.jpg`)).toString("base64"));

rmSync(BINGKAI, { recursive: true, force: true });
mkdirSync(BINGKAI, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.setContent(html, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
const { saat: SAAT, mulaSuara: MULA, kilau: KILAU, segmen } = await p.evaluate(() => window.KONTEN);
// Segmen suara: [[dari, hingga, mula], …] (saat dalam fail suara → saat dalam video). Lalai: seluruh fail pada MULA.
const SEGMEN = segmen ?? [[0, 999, MULA]];
const hanya = process.env.BINGKAI_SAHAJA; // cth "1,4.5,9" untuk pratonton cepat
const senarai = hanya ? hanya.split(",").map((s) => Math.round(Number(s) * FPS)) : [...Array(FPS * SAAT).keys()];
for (const i of senarai) {
  await p.evaluate((t) => window.render(t), i / FPS);
  await p.screenshot({ path: join(BINGKAI, `${String(i).padStart(4, "0")}.jpg`), type: "jpeg", quality: 92 });
  if (i % 90 === 0) console.log(`bingkai ${i}/${FPS * SAAT}`);
}
await b.close();
if (hanya) {
  console.log(`Pratonton dalam ${BINGKAI}`);
  process.exit(0);
}

execFileSync("python3", [join(SINI, "konten-sudut", "muzik-lembut.py"), MUZIK, String(SAAT), String(KILAU)], { stdio: "inherit" });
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
          `[2:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11,asplit=${SEGMEN.length}${SEGMEN.map((_, i) => `[s${i}]`).join("")};` +
            SEGMEN.map(([dari, hingga, mula], i) =>
              `[s${i}]atrim=${dari}:${hingga},asetpts=PTS-STARTPTS,adelay=${Math.round(mula * 1000)}:all=1[a${i}];`).join("") +
            `${SEGMEN.map((_, i) => `[a${i}]`).join("")}amix=inputs=${SEGMEN.length}:duration=longest:normalize=0,apad,asplit=2[v1][v2];` +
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
