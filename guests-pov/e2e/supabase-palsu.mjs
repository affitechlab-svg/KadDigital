// Pelayan Supabase PALSU (ujian sahaja): subset PostgREST + Auth + Storage dalam memori.
import http from "node:http";
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.PORT ?? 54331);
const db = { pakej: [], profil: [], pesanan: [], gambar: [], log_akses_galeri: [], tetapan_bayaran: [], lead: [], lawatan_harian: [] };
const storan = new Map(); // "bucket/path" -> Buffer
const tokenUpload = new Map(); // token -> "bucket/path"
let noPesanan = 1001;
const kiraanInvois = {}; // tahun -> nombor terakhir (tiru pencetus beri_no_invois)
function beriNoInvois(r) {
  if (r.no_invois || !["aktif", "tamat"].includes(r.status) || !r.dibayar_pada) return;
  const tahun = new Date(r.dibayar_pada).getFullYear();
  kiraanInvois[tahun] = (kiraanInvois[tahun] ?? 0) + 1;
  r.no_invois = `INV-${tahun}-${String(kiraanInvois[tahun]).padStart(4, "0")}`;
  r.invois_pada = r.dibayar_pada;
}
const PENGGUNA = { id: "00000000-0000-0000-0000-00000000000a", email: "admin@guestspov.my", aud: "authenticated", role: "authenticated" };

db.pakej.push(
  { kod: "mini", nama: "Mini", harga_sen: 1000, had_gambar: 50, had_video: 0, tempoh_simpan_hari: 7, boleh_video: false, slaid_maks: 0, kad_tema: true, susunan: 1 },
  { kod: "asas", nama: "Asas", harga_sen: 3900, had_gambar: 200, had_video: 0, tempoh_simpan_hari: 30, boleh_video: false, slaid_maks: 0, kad_tema: true, susunan: 2 },
  { kod: "popular", nama: "Popular", harga_sen: 6900, had_gambar: 500, had_video: 50, tempoh_simpan_hari: 90, boleh_video: true, slaid_maks: 0, kad_tema: true, susunan: 3 },
  { kod: "premium", nama: "Premium", harga_sen: 8900, had_gambar: null, had_video: 100, tempoh_simpan_hari: 180, boleh_video: true, slaid_maks: 0, kad_tema: true, susunan: 4 },
);
db.profil.push({ id: PENGGUNA.id, nama: "Admin", peranan: "admin" });
db.tetapan_bayaran.push({ id: 1, nama_bank: "", no_akaun: "", nama_pemegang: "", qr_laluan: null, catatan: "", minit_qr: 5, nama_perniagaan: "Guest's POV", no_ssm: "", alamat: "", emel: "", telefon: "", nota_cukai: "", dikemas_pada: new Date().toISOString() });

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,HEAD,OPTIONS",
  "access-control-expose-headers": "content-range",
};

function hantar(res, status, badan, kepala = {}) {
  const isi = badan === undefined ? "" : Buffer.isBuffer(badan) ? badan : JSON.stringify(badan);
  res.writeHead(status, { "content-type": Buffer.isBuffer(badan) ? "application/octet-stream" : "application/json", ...cors, ...kepala });
  res.end(isi);
}

function nilai(v) {
  if (v === "null") return null;
  if (v === "true") return true;
  if (v === "false") return false;
  return v;
}

function padan(baris, params) {
  for (const [k, v] of params) {
    if (["select", "order", "limit", "offset", "or", "columns"].includes(k)) continue;
    const [op, ...r] = v.split(".");
    const sasar = r.join(".");
    const x = baris[k];
    if (op === "eq" && String(x) !== String(nilai(sasar)) && !(x === null && sasar === "null")) return false;
    if (op === "not" && sasar === "is.null" && (x === null || x === undefined)) return false;
    if (op === "lt" && !(x !== null && String(x) < sasar)) return false;
    if (op === "gte" && !(x !== null && x !== undefined && String(x) >= sasar.slice(0, String(x).length))) return false;
    if (op === "in") {
      const senarai = sasar.replace(/^\(|\)$/g, "").split(",").map((s) => s.replace(/^"|"$/g, ""));
      if (!senarai.includes(String(x))) return false;
    }
  }
  return true;
}

function lalai(jadual, b) {
  const kini = new Date().toISOString();
  if (jadual === "pesanan")
    return { id: randomUUID(), kod_rujukan: `GP-${noPesanan++}`, status: "baru", dibayar_pada: null, kaedah_bayaran: null, tema_kod: "pastel-ceria", gaya_qr: "kotak", benarkan_sokongan: false, warna: {}, teks_kad: {}, slug_upload: null, token_galeri: null, pin_hash: null, upload_tutup_pada: null, simpan_hingga: null, anggaran_tetamu: null, catatan: null, token_bayar: null, no_invois: null, invois_pada: null, resit_laluan: null, resit_dihantar_pada: null, kaedah_dipilih: null, dicipta_pada: kini, ...b };
  if (jadual === "lead") return { id: randomUUID(), status: "baru", nota_admin: "", jenis_majlis: "", tajuk_majlis: "", lokasi: "", tarikh_majlis: null, anggaran_tetamu: null, catatan: null, sumber: "terus", kempen: null, dicipta_pada: kini, dikemas_kini_pada: kini, ...b };
  if (jadual === "log_akses_galeri") return { id: randomUUID(), dicipta_pada: kini, ...b };
  if (jadual === "gambar") return { id: randomUUID(), laluan_kecil: null, caption: null, dipilih_slaid: false, disembunyi: false, dicipta_pada: kini, ...b };
  return b;
}

function ambilFailMultipart(req, isi) {
  const m = (req.headers["content-type"] ?? "").match(/boundary=(.+)$/);
  if (!m) return isi;
  const sempadan = Buffer.from("--" + m[1]);
  let mula = 0;
  while ((mula = isi.indexOf(sempadan, mula)) !== -1) {
    const akhirKepala = isi.indexOf("\r\n\r\n", mula);
    const kepala = isi.slice(mula, akhirKepala).toString();
    const seterusnya = isi.indexOf(sempadan, akhirKepala);
    if (/filename=|name=""/.test(kepala) && seterusnya !== -1) return isi.slice(akhirKepala + 4, seterusnya - 2);
    mula = akhirKepala;
  }
  return isi;
}

async function badan(req) {
  const c = [];
  for await (const x of req) c.push(x);
  return Buffer.concat(c);
}

function rest(req, res, jadual, params, isi) {
  const t = db[jadual];
  if (!t) return hantar(res, 404, { message: "tiada jadual" });
  const objek = (req.headers.accept ?? "").includes("vnd.pgrst.object");
  const kira = (req.headers.prefer ?? "").includes("count=exact");
  let baris = t.filter((r) => padan(r, params));
  if (req.method === "POST") {
    const masuk = [].concat(JSON.parse(isi.toString() || "[]")).map((b) => lalai(jadual, b));
    if (jadual === "pesanan") masuk.forEach(beriNoInvois);
    t.push(...masuk);
    baris = masuk;
  } else if (req.method === "PATCH") {
    const ubah = JSON.parse(isi.toString());
    baris.forEach((r) => {
      const bebas = { ...ubah };
      if (r.no_invois) { delete bebas.no_invois; delete bebas.invois_pada; } // nombor invois kekal
      Object.assign(r, bebas);
      if (jadual === "pesanan") beriNoInvois(r);
    });
  } else if (req.method === "DELETE") {
    db[jadual] = t.filter((r) => !baris.includes(r));
  }
  const order = params.get("order");
  if (order) {
    const [kol, arah] = order.split(".");
    baris = [...baris].sort((a, b) => (String(a[kol]) < String(b[kol]) ? -1 : 1) * (arah === "desc" ? -1 : 1));
  }
  const limit = params.get("limit");
  if (limit) baris = baris.slice(0, Number(limit));
  const kepala = kira ? { "content-range": `0-${Math.max(0, baris.length - 1)}/${baris.length}` } : {};
  if (req.method === "HEAD") return hantar(res, 200, undefined, kepala);
  if (objek) {
    if (baris.length !== 1) return hantar(res, 406, { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned" });
    return hantar(res, 200, baris[0], kepala);
  }
  return hantar(res, 200, baris, kepala);
}

function rpc(res, nama, a) {
  if (nama === "semak_had_kadar") return hantar(res, 200, true);
  if (nama === "tambah_lawatan") {
    const tarikh = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
    const r = db.lawatan_harian.find((x) => x.tarikh === tarikh && x.sumber === a.p_sumber);
    if (r) r.bil += 1;
    else db.lawatan_harian.push({ tarikh, sumber: a.p_sumber, bil: 1 });
    return hantar(res, 204);
  }
  if (nama === "simpan_gambar") {
    const p = db.pesanan.find((x) => x.slug_upload === a.p_slug);
    if (!p || p.status !== "aktif") return hantar(res, 400, { message: "UPLOAD_DITUTUP" });
    for (const f of a.p_fail) {
      db.gambar.push(lalai("gambar", { pesanan_id: p.id, laluan: f.laluan, laluan_kecil: f.laluan_kecil, jenis: f.jenis, jenis_mime: f.jenis_mime, saiz_bait: f.saiz_bait, nama_tetamu: a.p_nama_tetamu, caption: (f.caption || '').trim() || a.p_caption || null }));
    }
    return hantar(res, 200, a.p_fail.length);
  }
  return hantar(res, 404, { message: "rpc tiada" });
}

async function storage(req, res, laluan, url, isi) {
  let m;
  if ((m = laluan.match(/^object\/upload\/sign\/([^/]+)\/(.+)$/))) {
    const kunci = `${m[1]}/${decodeURIComponent(m[2])}`;
    if (req.method === "POST") {
      const token = randomUUID();
      tokenUpload.set(token, kunci);
      return hantar(res, 200, { url: `/object/upload/sign/${kunci}?token=${token}`, token });
    }
    if (req.method === "PUT") {
      if (tokenUpload.get(url.searchParams.get("token")) !== kunci) return hantar(res, 400, { message: "token salah" });
      storan.set(kunci, ambilFailMultipart(req, isi));
      return hantar(res, 200, { Key: kunci });
    }
  }
  if ((m = laluan.match(/^object\/list\/([^/]+)$/))) {
    const b = JSON.parse(isi.toString());
    const awalan = `${m[1]}/${b.prefix}/`;
    const hasil = [...storan].filter(([k]) => k.startsWith(awalan) && !k.slice(awalan.length).includes("/") && k.slice(awalan.length).includes(b.search ?? "")).map(([k, v]) => ({ name: k.slice(awalan.length), metadata: { size: v.length } }));
    return hantar(res, 200, hasil);
  }
  if ((m = laluan.match(/^object\/sign\/([^/]+)$/)) && req.method === "POST") {
    const b = JSON.parse(isi.toString());
    return hantar(res, 200, b.paths.map((p) => ({ path: p, signedURL: `/object/sign/${m[1]}/${p}?token=palsu`, error: null })));
  }
  if ((m = laluan.match(/^object\/sign\/([^/]+)\/(.+)$/)) && req.method === "POST") {
    return hantar(res, 200, { signedURL: `/object/sign/${m[1]}/${m[2]}?token=palsu` });
  }
  if ((m = laluan.match(/^object\/sign\/([^/]+)\/(.+)$/)) && req.method === "GET") {
    const d = storan.get(`${m[1]}/${decodeURIComponent(m[2])}`);
    return d ? hantar(res, 200, d, { "content-type": "image/jpeg" }) : hantar(res, 404, { message: "tiada" });
  }
  if ((m = laluan.match(/^object\/([^/]+)$/)) && req.method === "DELETE") {
    const b = JSON.parse(isi.toString());
    for (const p of b.prefixes ?? []) storan.delete(`${m[1]}/${p}`);
    return hantar(res, 200, []);
  }
  if ((m = laluan.match(/^object\/([^/]+)\/(.+)$/)) && (req.method === "POST" || req.method === "PUT") && !["list", "sign", "upload"].includes(m[1])) {
    const kunci = `${m[1]}/${decodeURIComponent(m[2])}`;
    storan.set(kunci, ambilFailMultipart(req, isi));
    return hantar(res, 200, { Key: kunci });
  }
  if ((m = laluan.match(/^object\/(?:authenticated\/)?([^/]+)\/(.+)$/)) && req.method === "GET") {
    const d = storan.get(`${m[1]}/${decodeURIComponent(m[2])}`);
    return d ? hantar(res, 200, d) : hantar(res, 404, { message: "tiada" });
  }
  return hantar(res, 404, { message: `storage tiada: ${laluan}` });
}

http
  .createServer(async (req, res) => {
    if (req.method === "OPTIONS") return hantar(res, 204);
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const isi = await badan(req);
    const p = url.pathname;
    try {
      if (p === "/__keadaan") return hantar(res, 200, { pesanan: db.pesanan, gambar: db.gambar, tetapan_bayaran: db.tetapan_bayaran, lead: db.lead, lawatan_harian: db.lawatan_harian, storan: [...storan.keys()] });
      if (p === "/__seed" && req.method === "POST") {
        const b = JSON.parse(isi.toString());
        for (const [k, v] of Object.entries(b)) db[k].push(...v.map((r) => lalai(k, r)));
        return hantar(res, 200, { ok: true });
      }
      if (p === "/__storan" && req.method === "POST") {
        storan.set(url.searchParams.get("kunci"), isi);
        return hantar(res, 200, { ok: true });
      }
      if (p === "/auth/v1/token") {
        const b = JSON.parse(isi.toString());
        if (b.password !== "rahsia123") return hantar(res, 400, { error: "invalid_grant", error_description: "Invalid login credentials" });
        return hantar(res, 200, { access_token: "palsu", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "palsu", user: PENGGUNA });
      }
      if (p === "/auth/v1/user") return req.headers.authorization === "Bearer palsu" ? hantar(res, 200, PENGGUNA) : hantar(res, 401, { message: "no" });
      if (p === "/auth/v1/logout") return hantar(res, 204);
      if (p.startsWith("/rest/v1/rpc/")) return rpc(res, p.slice(13), JSON.parse(isi.toString() || "{}"));
      if (p.startsWith("/rest/v1/")) return rest(req, res, p.slice(9), url.searchParams, isi);
      if (p.startsWith("/storage/v1/")) return storage(req, res, p.slice(12), url, isi);
      hantar(res, 404, { message: "tiada" });
    } catch (e) {
      hantar(res, 500, { message: String(e) });
    }
  })
  .listen(PORT, () => console.log(`supabase palsu di ${PORT}`));
