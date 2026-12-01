import { createClient } from "@supabase/supabase-js";

/**
 * Klien service-role — MEMINTAS RLS. Hanya untuk kod server (route handler /
 * Server Component halaman tetamu & galeri) SELEPAS slug/token/PIN disahkan.
 * Jangan sekali-kali import dari komponen "use client".
 */
export function ciptaKlienPentadbir() {
  if (typeof window !== "undefined") {
    throw new Error("Klien pentadbir hanya boleh digunakan di server");
  }
  const kunci = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!kunci) throw new Error("SUPABASE_SERVICE_ROLE_KEY tidak ditetapkan");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, kunci, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const BUCKET_GAMBAR = "gambar-majlis";
