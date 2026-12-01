import { redirect } from "next/navigation";
import { dapatkanPesanan } from "@/lib/data";
import { berikanAksesGaleri } from "@/lib/galeri";
import { skemaId } from "@/lib/skema/pesanan";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";
import { jawapanRalat } from "@/lib/util/had";

/** Admin buka galeri tanpa PIN. Middleware sudah pastikan admin; RLS pastikan sekali lagi. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!skemaId.safeParse(id).success) return jawapanRalat("ID tidak sah", 400);
  const p = await dapatkanPesanan(await ciptaKlienPelayan(), id);
  if (!p?.token_galeri || p.status !== "aktif") return jawapanRalat("Galeri tidak aktif", 404);
  await berikanAksesGaleri(p.token_galeri);
  redirect(`/g/${p.token_galeri}`);
}
