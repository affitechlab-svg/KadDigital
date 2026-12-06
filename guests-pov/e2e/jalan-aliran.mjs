// Ujian aliran penuh Guest's POV dalam pelayar sebenar (Playwright), guna Supabase PALSU
// (e2e/supabase-palsu.mjs) — supaya boleh dijalankan tanpa Docker.
// BUKAN pengganti ujian dengan Supabase sebenar (RLS/storan sebenar diuji berasingan,
// lihat supabase/tests/ dan README).
//
// Guna:  pnpm test:aliran      (akan build semula app dengan env ujian)
import { chromium } from "@playwright/test";
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..");
const HASIL = join(AKAR, "e2e", "hasil");
const B = "http://localhost:3100";
const ENV = {
  ...process.env,
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54331",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "ujian",
  SUPABASE_SERVICE_ROLE_KEY: "ujian",
  RAHSIA_APP: "rahsia-ujian-yang-panjang-sekali-0123456789",
  NEXT_PUBLIC_URL_APP: B,
  ASAL_LANDING: "http://localhost:3200",
};
const lapor = (...a) => console.log("✔", ...a);
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

function semak(syarat, mesej) {
  if (!syarat) throw new Error(mesej);
}

async function sedia(url) {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* belum sedia */
    }
    await tunggu(500);
  }
  throw new Error(`Pelayan tidak sedia: ${url}`);
}

mkdirSync(HASIL, { recursive: true });
console.log("Build app dengan env ujian…");
execFileSync("pnpm", ["-s", "build"], { cwd: AKAR, env: ENV, stdio: "inherit" });
const palsu = spawn("node", [join(AKAR, "e2e", "supabase-palsu.mjs")], { stdio: "ignore" });
const next = spawn("pnpm", ["-s", "start"], { cwd: AKAR, env: ENV, stdio: "ignore", detached: true });

// Jika versi Playwright projek berbeza daripada pelayar terpasang, tetapkan PLAYWRIGHT_EXECUTABLE_PATH.
const b = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
try {
  await sedia(B + "/admin/masuk");
  const ralatJs = [];

  // Gambar ujian dijana oleh pelayar (tiada fail binari dalam repo)
  const pj = await b.newPage({ viewport: { width: 800, height: 600 } });
  const foto = [];
  for (const [i, w] of ["#ff8c78", "#78bea0", "#9682dc"].entries()) {
    await pj.setContent(`<body style="margin:0;background:${w};display:grid;place-items:center;height:100vh"><div style="width:300px;height:300px;border-radius:50%;background:#fff"></div></body>`);
    const f = join(HASIL, `foto${i + 1}.jpg`);
    await pj.screenshot({ path: f, type: "jpeg", quality: 85 });
    foto.push(f);
  }
  await pj.setContent(`<body style="margin:0;background:#fff;display:grid;place-items:center;height:100vh"><div style="width:400px;height:400px;background:repeating-conic-gradient(#000 0 25%,#fff 0 50%) 0 0/40px 40px"></div></body>`);
  const failQr = join(HASIL, "qr-duitnow.png");
  await pj.screenshot({ path: failQr, type: "png" });

  // ---------- ADMIN ----------
  const admin = await b.newContext({ viewport: { width: 1280, height: 840 }, acceptDownloads: true });
  const a = await admin.newPage();
  a.on("pageerror", (e) => ralatJs.push("admin: " + e.message));
  await a.goto(B + "/admin/masuk");
  await a.fill("#emel", "admin@guestspov.my");
  await a.fill("#kataLaluan", "salah123");
  await a.click('button:has-text("Masuk")');
  await a.waitForSelector("text=E-mel atau kata laluan salah");
  lapor("kata laluan salah ditolak");
  await a.fill("#kataLaluan", "rahsia123");
  await a.click('button:has-text("Masuk")');
  await a.waitForURL(B + "/admin");
  lapor("log masuk admin");

  // ---------- TETAPAN BAYARAN ----------
  await a.click("text=💳 Bayaran");
  await a.waitForURL(B + "/admin/tetapan");
  await a.fill("#nama_bank", "Maybank");
  await a.fill("#no_akaun", "5641 2345 6789");
  await a.fill("#nama_pemegang", "Guest's POV Enterprise");
  await a.fill("#catatan", "Letak kod tempahan sebagai rujukan.");
  await a.setInputFiles('input[name="qr"]', failQr);
  await a.fill("#nama_perniagaan", "Guest's POV Enterprise");
  await a.fill("#no_ssm", "202503123456 (JM1234567-X)");
  await a.fill("#alamat", "No 1, Jalan Contoh,\n40000 Shah Alam, Selangor");
  await a.fill("#nota_cukai", "Tidak berdaftar di bawah SST");
  await a.click("text=Simpan tetapan bayaran");
  await a.waitForSelector("text=Tetapan bayaran disimpan");
  await a.reload();
  semak((await a.inputValue("#nama_bank")) === "Maybank" && (await a.locator('img[alt="QR DuitNow"]').count()) === 1, "tetapan bayaran tidak disimpan");
  lapor("tetapan bayaran: bank + QR DuitNow disimpan");

  await a.click("text=+ Tempahan");
  const mesej = ["*TEMPAHAN BAHARU — Guest's POV*", "", "*Pakej:* Popular (RM69)", "", "*Nama:* Siti Aminah", "*Telefon:* 012-345 6789", "", "*Jenis majlis:* Perkahwinan", "*Nama majlis:* Aisyah & Hakim", "*Tarikh:* 14 Mac 2027", "*Lokasi:* Dewan Seri Melati, Shah Alam", "*Anggaran tetamu:* 300 – 700", "", "*Catatan:* Tema sage green"].join("\n");
  await a.fill('textarea[aria-label="Mesej tempahan WhatsApp"]', mesej);
  await a.click("text=Isi borang dari mesej");
  await a.waitForSelector("text=9 medan diisi");
  semak((await a.inputValue("#f-tarikh_majlis")) === "2027-03-14" && (await a.isChecked("input[value=popular]")), "hurai mesej gagal");
  lapor("tampal mesej WhatsApp -> borang diisi");
  await a.click("text=Simpan tempahan");
  await a.waitForURL(/tempahan\/[0-9a-f-]{36}$/);
  const idPesanan = a.url().split("/").pop();
  lapor("tempahan disimpan");

  // ---------- INVOIS & HALAMAN BAYARAN ----------
  const waInvois = await a.getAttribute('a:has-text("Hantar invois via WhatsApp")', "href");
  const teksInvois = decodeURIComponent(waInvois.split("text=")[1]);
  semak(waInvois.startsWith("https://wa.me/60123456789") && teksInvois.includes("RM69") && teksInvois.includes("5641 2345 6789") && teksInvois.includes("DuitNow"), "invois WhatsApp tidak lengkap");
  const tokenBayar = teksInvois.match(/\/bayar\/([A-Za-z0-9]{24})/)[1];
  lapor("invois WhatsApp: harga, bank, QR & pautan bayaran");

  const telB = await b.newContext({ viewport: { width: 390, height: 844 } });
  await telB.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B });
  const by = await telB.newPage();
  by.on("pageerror", (e) => ralatJs.push("bayar: " + e.message));
  await by.clock.install();
  await by.goto(B + "/bayar/" + tokenBayar);
  semak((await by.textContent('[data-ujian="jumlah"]')).trim() === "RM69", "jumlah halaman bayaran salah");
  await by.click('button[aria-label="Salin No akaun"]');
  semak((await by.evaluate(() => navigator.clipboard.readText())) === "564123456789", "salin no akaun gagal");
  lapor("halaman bayaran: jumlah RM69, bank & salin no akaun");
  {
    const c = await b.newContext({ viewport: { width: 360, height: 800 } });
    const p360 = await c.newPage();
    await p360.goto(B + "/bayar/" + tokenBayar);
    semak((await p360.evaluate(() => document.documentElement.scrollWidth)) <= 360, "/bayar melebar pada 360px");
    await p360.screenshot({ path: join(HASIL, "bayar-bank-360.png"), fullPage: true });
    await c.close();
  }
  await by.click('role=tab[name="📱 DuitNow QR"]');
  await by.click("text=Tunjuk QR DuitNow");
  await by.waitForFunction(() => document.querySelector('[data-ujian="qr-duitnow"]')?.naturalWidth > 0);
  semak((await by.textContent('[role="timer"]')).includes("5:00") || (await by.textContent('[role="timer"]')).includes("4:5"), "pemasa tidak bermula 5:00");
  await by.screenshot({ path: join(HASIL, "bayar-qr-390.png") });
  await by.clock.fastForward("05:01");
  await by.waitForSelector("text=QR tamat tempoh");
  await by.screenshot({ path: join(HASIL, "bayar-qr-tamat-390.png") });
  await by.click("text=Jana semula QR");
  await by.waitForSelector('[role="timer"]:has-text("⏱")');
  lapor("DuitNow QR: pemasa 5:00 → tamat (kabur) → jana semula");
  await by.setInputFiles('input[aria-label="Fail resit"]', foto[0]);
  await by.click("text=Hantar resit");
  await by.waitForSelector("text=Resit diterima");
  await by.screenshot({ path: join(HASIL, "bayar-resit-390.png") });
  const keadaan = await (await fetch("http://127.0.0.1:54331/__keadaan")).json();
  const pb = keadaan.pesanan.find((x) => x.id === idPesanan);
  semak(pb.status === "baru" && pb.kaedah_dipilih === "duitnow" && /^resit\//.test(pb.resit_laluan), "resit tidak direkod / status berubah");
  semak((await fetch(B + "/bayar/" + "X".repeat(24))).status === 404, "token bayar salah tidak 404");
  semak((await fetch(B + "/invois/" + tokenBayar)).status === 404, "invois sepatutnya 404 sebelum dibayar");
  await a.goto(B + "/admin");
  await a.waitForSelector("text=1 resit menunggu semakan");
  await a.click("text=Semak sekarang");
  await a.waitForURL(/status=resit/);
  semak((await a.locator("ul > li").count()) === 1, "tapisan resit tidak tepat");
  await a.click("text=Aisyah & Hakim");
  await a.waitForURL(/tempahan\/[0-9a-f-]{36}$/);
  await a.waitForSelector("text=🧾 Resit diterima");
  await a.waitForFunction(() => document.querySelector('img[alt="Resit bayaran customer"]')?.naturalWidth > 0);
  await a.screenshot({ path: join(HASIL, "admin-resit.png") });
  lapor("resit: diupload customer, status kekal 'baru'; admin nampak banner, tapisan & pratonton resit");

  await a.click("text=Tandakan dibayar & aktifkan");
  await a.waitForSelector("text=Pesanan diaktifkan");
  const pin = (await a.textContent("p.tracking-\\[0\\.3em\\]")).trim();
  const wa = await a.getAttribute('a:has-text("via WhatsApp")', "href");
  const teks = decodeURIComponent(wa.split("text=")[1]);
  semak(/^\d{6}$/.test(pin) && wa.startsWith("https://wa.me/60123456789") && teks.includes(pin), "mesej hantar tidak lengkap");
  const slug = teks.match(/\/u\/([a-z2-9]{10})/)[1];
  const token = teks.match(/\/g\/([A-Za-z0-9]{24})/)[1];
  semak((await fetch(B + "/invois/" + tokenBayar)).status === 200, "invois tiada selepas dibayar");
  const pautanInvois = teks.match(/\/invois\/([A-Za-z0-9]{24})/);
  semak(pautanInvois && pautanInvois[1] === tokenBayar, "mesej WhatsApp tiada link invois");
  {
    const iv = await telB.newPage();
    iv.on("pageerror", (e) => ralatJs.push("invois: " + e.message));
    await iv.goto(B + "/invois/" + tokenBayar);
    const isi = await iv.textContent("article");
    semak(/INV-\d{4}-0001/.test(isi) && isi.includes("DIBAYAR") && isi.includes("Guest's POV Enterprise") && isi.includes("202503123456") && isi.includes("Tidak berdaftar di bawah SST") && isi.includes("Siti Aminah"), "kandungan invois tidak lengkap");
    semak((await iv.textContent('[data-ujian="jumlah-invois"]')).trim() === "RM 69.00", "jumlah invois salah");
    semak((await iv.evaluate(() => document.documentElement.scrollWidth)) <= 390, "invois melebar pada 390px");
    await iv.screenshot({ path: join(HASIL, "invois-390.png"), fullPage: true });
    await iv.setViewportSize({ width: 900, height: 1200 });
    await iv.emulateMedia({ media: "print" });
    await iv.screenshot({ path: join(HASIL, "invois-cetak.png"), fullPage: true });
    await iv.close();
  }
  lapor("invois: INV-tahun-0001, DIBAYAR, maklumat perniagaan, RM 69.00; link dalam mesej WhatsApp");
  lapor("dibayar: PIN dipapar & mesej WhatsApp lengkap");
  await by.goto(B + "/bayar/" + tokenBayar);
  await by.waitForSelector("text=Bayaran telah disahkan");
  lapor("halaman bayaran: papar 'Bayaran telah disahkan' selepas admin sahkan");
  {
    const s2 = await (await admin.newPage());
    await s2.goto(B + "/admin");
    semak((await s2.locator("text=resit menunggu semakan").count()) === 0, "banner resit masih ada selepas dibayar");
    await s2.close();
    lapor("admin: banner resit hilang selepas bayaran disahkan");
  }

  await a.goto(B + `/admin/tempahan/${idPesanan}/kad`);
  await a.click('button:has-text("Emas Klasik")');
  await a.click("text=Simpan reka bentuk");
  await a.waitForSelector("text=Reka bentuk kad disimpan");
  const [dl] = await Promise.all([a.waitForEvent("download", { timeout: 60000 }), a.click('button:has-text("Kad meja (A6)")')]);
  await dl.saveAs(join(HASIL, "kad-A6.png"));
  lapor("studio: tema disimpan & PNG A6 dimuat turun");

  // ---------- TETAMU (telefon) ----------
  const tel = await b.newContext({ viewport: { width: 390, height: 844 } });

  // ---------- CUSTOMER: reka kad di /kad/[token] ----------
  const k = await tel.newPage();
  k.on("pageerror", (e) => ralatJs.push("kad: " + e.message));
  await k.goto(B + "/kad/" + token);
  semak((await k.locator("text=SVG").count()) === 0, "butang SVG tidak sepatutnya dipapar kepada customer");
  await k.click('button:has-text("Bunga Blush")');
  await k.click('button:has-text("Bucu lembut")');
  await k.click("text=Simpan reka bentuk");
  await k.waitForSelector("text=Reka bentuk kad disimpan");
  await k.reload();
  semak((await k.getAttribute('button:has-text("Bunga Blush")', "aria-pressed")) === "true", "tema customer tidak disimpan");
  semak((await k.getAttribute('button:has-text("Bucu lembut")', "aria-pressed")) === "true", "corak QR tidak disimpan");
  lapor("customer: tukar tema & corak QR di /kad, disimpan selepas muat semula; tiada SVG");

  const t = await tel.newPage();
  t.on("pageerror", (e) => ralatJs.push("tetamu: " + e.message));
  await t.goto(B + "/u/" + slug);
  await t.setInputFiles("#pilih-fail", foto);
  await t.fill("#nama", "Mak Long Ros");
  const caption = ["Selamat pengantin baru! 🤍", "Geng asrama reunion terus 😂", ""];
  for (const [i, c] of caption.entries()) if (c) await t.fill(`#caption-${i + 1}`, c);
  await t.click('button:has-text("Hantar 🚀")');
  await t.waitForSelector("text=Terima kasih, Mak Long Ros!", { timeout: 30000 });
  lapor("tetamu: 3 gambar dengan caption berasingan dihantar");

  // ---------- GALERI ----------
  const g = await tel.newPage();
  g.on("pageerror", (e) => ralatJs.push("galeri: " + e.message));
  await g.goto(B + "/g/" + token);
  await g.fill("#pin", pin === "000000" ? "111111" : "000000");
  await g.click("text=Buka galeri");
  await g.waitForSelector("text=PIN salah");
  await g.fill("#pin", pin);
  await g.click("text=Buka galeri");
  await g.waitForSelector("text=3 gambar");
  semak((await g.textContent("main")).includes("2 ucapan"), "kiraan ucapan bukan 2");
  for (const c of caption.filter(Boolean)) semak(await g.isVisible(`text=${c}`), `caption hilang: ${c}`);
  lapor("galeri: setiap gambar papar caption sendiri (2 ucapan, 1 tanpa caption)");
  lapor("galeri: PIN salah ditolak, PIN betul dibuka");
  semak((await g.locator("text=Slaid").count()) === 0, "slaid tidak sepatutnya dipapar (dibuang dari pakej)");
  // ---------- PRIVASI: admin perlu kebenaran tuan rumah ----------
  await a.goto(B + `/api/admin/galeri/${idPesanan}`);
  await a.waitForSelector("text=Akses ditolak: tiada kebenaran tuan rumah");
  lapor("privasi: admin ditolak tanpa kebenaran tuan rumah");
  await g.goto(B + "/g/" + token);
  await g.locator("details summary").click();
  await g.check('input[type="checkbox"]');
  await g.waitForTimeout(800);
  await a.goto(B + `/api/admin/galeri/${idPesanan}`);
  await a.waitForSelector("text=Mod bantuan admin");
  lapor("privasi: selepas dibenarkan, admin buka galeri (mod bantuan)");
  await g.goto(B + "/g/" + token);
  await g.locator("details summary").click();
  await g.waitForSelector("text=Dibuka pada");
  await g.uncheck('input[type="checkbox"]');
  await g.waitForTimeout(800);
  await a.reload();
  await a.waitForSelector("text=Buka galeri");
  lapor("privasi: akses direkod untuk tuan rumah; tarik balik kebenaran → admin diminta PIN");

  // ---------- PADAM GAMBAR ----------
  g.once("dialog", (d) => d.accept());
  await g.click("button:has-text('🗑️ Padam') >> nth=2");
  await g.waitForTimeout(800);
  await g.reload();
  await g.waitForSelector("text=2 gambar");
  lapor("padam: gambar dibuang (3 → 2)");

  const kuki = (await tel.cookies()).map((c) => `${c.name}=${c.value}`).join("; ");
  const zip = await fetch(B + `/api/galeri/zip?token=${token}`, { headers: { cookie: kuki } });
  const failZip = join(HASIL, "galeri.zip");
  writeFileSync(failZip, Buffer.from(await zip.arrayBuffer()));
  try {
    semak(execFileSync("unzip", ["-t", failZip]).toString().includes("No errors"), "ZIP rosak");
    lapor("ZIP sah");
  } catch (e) {
    if (e.code === "ENOENT") console.log("(unzip tiada — langkau semakan ZIP)");
    else throw e;
  }
  semak((await fetch(B + `/api/galeri/zip?token=${token}`)).status === 401, "ZIP tanpa PIN tidak disekat");
  lapor("ZIP tanpa PIN disekat (401)");

  await g.goto(B + "/g/" + token);
  await g.locator("details summary").click();
  await g.click("text=🔒 Kunci galeri");
  await g.waitForSelector("text=Buka galeri");
  lapor("kunci galeri: PIN diminta semula");

  // --- Leads & sumber: landing page sebenar (URL_API ditukar ke app ujian) di http://localhost:3200 ---
  const asing = await fetch(B + "/api/lead", { method: "POST", headers: { origin: "https://jahat.com", "content-type": "text/plain" }, body: "{}" });
  semak(asing.status === 403, `lead dari asal asing tidak ditolak (${asing.status})`);
  lapor("lead: asal (Origin) asing ditolak 403");
  const htmlLanding = readFileSync(join(AKAR, "..", "landing", "guests-pov", "index.html"), "utf8").replace('var URL_API = "https://guests-pov.vercel.app";', `var URL_API = "${B}";`);
  const pelayanLanding = createServer((_q, r) => { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(htmlLanding); }).listen(3200);
  try {
    const kL = await b.newContext({ viewport: { width: 390, height: 844 } });
    await kL.route(/wa\.me|fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    const lp = await kL.newPage();
    const ralatLanding = [];
    lp.on("pageerror", (e) => ralatLanding.push(e.message));
    await lp.goto("http://localhost:3200/?dari=TikTok-Akaun2", { waitUntil: "domcontentloaded" });
    await lp.reload({ waitUntil: "domcontentloaded" }); // sesi sama: tidak dikira dua kali
    const keadaan = async () => (await fetch("http://127.0.0.1:54331/__keadaan")).json();
    let ks = await keadaan();
    for (let i = 0; i < 20 && !ks.lawatan_harian.length; i++) { await tunggu(250); ks = await keadaan(); }
    semak(ks.lawatan_harian.length === 1 && ks.lawatan_harian[0].sumber === "tiktok-akaun2" && ks.lawatan_harian[0].bil === 1, "lawatan tidak dikira betul: " + JSON.stringify(ks.lawatan_harian));
    lapor("landing: lawatan dikira sekali setiap sesi ikut ?dari= (tiktok-akaun2)");

    const lusa = new Date(Date.now() + 8 * 3600e3 + 2 * 86400e3).toISOString().slice(0, 10);
    await lp.check('input[name="pakej"][value="Mini"]', { force: true });
    await lp.fill("#f-nama", "Lead Last Minit");
    await lp.fill("#f-tel", "011-2233 4455");
    await lp.selectOption("#f-jenis", { index: 1 });
    await lp.fill("#f-tajuk", "Farah & Danial");
    await lp.fill("#f-tarikh", lusa);
    await lp.fill("#f-lokasi", "Dewan Seri Melati");
    await lp.click("#borang-tempah button[type=submit]");
    for (let i = 0; i < 20 && !ks.lead.length; i++) { await tunggu(250); ks = await keadaan(); }
    semak(ks.lead.length === 1, "lead tidak disimpan");
    semak(ks.lead[0].sumber === "tiktok-akaun2" && ks.lead[0].telefon === "601122334455" && ks.lead[0].pakej_kod === "mini", "lead salah: " + JSON.stringify(ks.lead[0]));
    semak(ralatLanding.length === 0, "Ralat JS landing: " + ralatLanding.join(" | "));
    lapor("landing: hantar borang → lead disimpan (sumber, telefon dinormalkan, pakej Mini)");
    await kL.close();

    await a.goto(B + "/admin");
    await a.waitForSelector("text=1 lead baharu belum dihubungi");
    await a.click("text=Follow up →");
    await a.waitForSelector("[data-ujian=lead]");
    const kad = a.locator("[data-ujian=lead]").first();
    semak((await kad.innerText()).includes("H-2") && (await kad.innerText()).includes("tiktok-akaun2"), "kad lead tiada H-2/sumber");
    const wa = await kad.locator("text=💬 Follow up WhatsApp").getAttribute("href");
    semak(wa.startsWith("https://wa.me/601122334455?text=") && decodeURIComponent(wa).includes("*Mini* untuk majlis Farah & Danial"), "pautan follow up salah: " + wa);
    await a.goto(B + "/admin/leads");
    const jadual = await a.locator("[data-ujian=jadual-sumber]").innerText();
    semak(/tiktok-akaun2\s+1\s+1\s+1\s+0\s+100%/.test(jadual.replace(/📍\s*/g, "")), "jadual sumber salah: " + jadual);
    lapor("admin: banner lead, kad H-2 + sumber, follow up WhatsApp, jadual ikut akaun (1 lawatan → 1 lead)");
    await a.selectOption("[data-ujian=lead] select[name=status]", "dihubungi");
    await a.fill("[data-ujian=lead] input[name=nota_admin]", "call balik petang");
    await a.click("[data-ujian=lead] >> text=Simpan");
    await a.waitForFunction(() => !document.body.innerText.includes("lead baharu"), null, { timeout: 5000 }).catch(() => {});
    ks = await keadaan();
    semak(ks.lead[0].status === "dihubungi" && ks.lead[0].nota_admin === "call balik petang", "status lead tidak disimpan");
    await a.click("[data-ujian=lead] >> text=+ Cipta tempahan");
    await a.waitForSelector("text=Diisi daripada lead Lead Last Minit");
    semak((await a.inputValue("#f-nama_customer")) === "Lead Last Minit" && (await a.inputValue("#f-tarikh_majlis")) === lusa, "borang tempahan tidak diisi dari lead");
    lapor("admin: status & nota lead disimpan; 'Cipta tempahan' isi borang dari lead");
    await a.screenshot({ path: join(HASIL, "admin-tempahan-dari-lead.png") });
    await a.goto(B + "/admin/leads");
    await a.screenshot({ path: join(HASIL, "admin-leads.png"), fullPage: true });
  } finally {
    pelayanLanding.close();
  }

  for (const u of ["/u/" + slug, "/kad/" + token, "/g/" + token, "/bayar/" + tokenBayar, "/admin/masuk"]) {
    const c = await b.newContext({ viewport: { width: 360, height: 800 } });
    await c.addCookies(await tel.cookies());
    const p = await c.newPage();
    await p.goto(B + u);
    const w = await p.evaluate(() => document.documentElement.scrollWidth);
    semak(w <= 360, `${u} melebar pada 360px (${w}px)`);
    await c.close();
  }
  lapor("tiada scroll mendatar pada 360px");
  semak(ralatJs.length === 0, "Ralat JS: " + ralatJs.join(" | "));
  console.log("\nSEMUA LANGKAH LULUS ✅");
} finally {
  await b.close();
  palsu.kill();
  try {
    process.kill(-next.pid);
  } catch {
    next.kill();
  }
}
