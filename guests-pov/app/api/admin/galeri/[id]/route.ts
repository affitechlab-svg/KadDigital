import { redirect } from "next/navigation";
import { dapatkanPesanan } from "@/lib/data";
import { berikanAksesGaleri } from "@/lib/galeri";
import { skemaId } from "@/lib/skema/pesanan";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";
import { jawapanRalat } from "@/lib/util/had";

/**
 * Admin buka galeri (mod bantuan) HANYA jika customer membenarkan (`benarkan_sokongan`).
 * Setiap akses direkod dalam `log_akses_galeri` (dilihat oleh customer). Kuki admin sah 1 jam.
 * Middleware sudah pastikan admin; RLS pastikan sekali lagi.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!skemaId.safeParse(id).success) return jawapanRalat("ID tidak sah", 400);
  const sb = await ciptaKlienPelayan();
  const p = await dapatkanPesanan(sb, id);
  if (!p?.token_galeri || p.status !== "aktif") return jawapanRalat("Galeri tidak aktif", 404);
  if (!p.benarkan_sokongan) redirect(`/admin/tempahan/${p.id}?galeri=tiada-izin`);

  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return jawapanRalat("Sila log masuk semula", 401);
  const { error } = await sb.from("log_akses_galeri").insert({ pesanan_id: p.id, admin_id: user.id });
  if (error) return jawapanRalat("Gagal merekod akses. Galeri tidak dibuka.", 500);

  await berikanAksesGaleri(p.token_galeri, "admin");
  redirect(`/g/${p.token_galeri}`);
}
