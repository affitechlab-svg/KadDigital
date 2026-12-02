import { cariPesananIkut, dapatkanPakej } from "@/lib/data";
import { TEMA_RINGKAS } from "@/lib/kad/tema";
import { skemaKadCustomer } from "@/lib/skema/pesanan";
import { ciptaKlienPentadbir } from "@/lib/supabase/pentadbir";
import { dalamHad, jawapanRalat } from "@/lib/util/had";

/**
 * Customer simpan reka kad QR dari /kad/[token]. Akses = token galeri rahsia (sama seperti muat turun kad).
 * Hanya medan reka kad boleh diubah.
 */
export async function POST(req: Request) {
  const hasil = skemaKadCustomer.safeParse(await req.json().catch(() => null));
  if (!hasil.success) return jawapanRalat(hasil.error.issues[0]?.message ?? "Data tidak sah", 400);
  const { token, tema_kod, gaya_qr, warna, teks_kad } = hasil.data;

  const sb = ciptaKlienPentadbir();
  if (!(await dalamHad(sb, req, `kad:${token}`, 30, 600))) {
    return jawapanRalat("Terlalu banyak cubaan. Sila cuba lagi dalam beberapa minit.", 429);
  }
  const p = await cariPesananIkut(sb, "token_galeri", token);
  if (!p || p.status !== "aktif") return jawapanRalat("Kad untuk majlis ini tidak aktif.", 403);

  const pakej = await dapatkanPakej(sb, p.pakej_kod);
  const temaDisimpan = pakej.kad_tema ? tema_kod : TEMA_RINGKAS.kod;

  const { error } = await sb
    .from("pesanan")
    .update({ tema_kod: temaDisimpan, gaya_qr, warna, teks_kad })
    .eq("id", p.id)
    .eq("token_galeri", token);
  if (error) return jawapanRalat("Gagal simpan. Sila cuba lagi.", 500);
  return Response.json({ ok: true, mesej: "Reka bentuk kad disimpan ✅" });
}
