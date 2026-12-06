"use server";

import { revalidatePath } from "next/cache";
import { skemaKemasLead } from "@/lib/skema/lead";
import { skemaId } from "@/lib/skema/pesanan";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";

/* Dijalankan dengan sesi admin — RLS (eh_admin()) melindungi jadual lead. */

export async function kemasLead(fd: FormData): Promise<void> {
  const hasil = skemaKemasLead.safeParse(Object.fromEntries(fd));
  if (!hasil.success) return;
  const { id, ...ubah } = hasil.data;
  const sb = await ciptaKlienPelayan();
  await sb.from("lead").update(ubah).eq("id", id);
  revalidatePath("/admin/leads");
}

export async function padamLead(fd: FormData): Promise<void> {
  const id = skemaId.safeParse(fd.get("id"));
  if (!id.success) return;
  const sb = await ciptaKlienPelayan();
  await sb.from("lead").delete().eq("id", id.data);
  revalidatePath("/admin/leads");
}
