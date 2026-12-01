import { BorangTempahan } from "@/komponen/admin/BorangTempahan";
import { dapatkanSemuaPakej } from "@/lib/data";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";

export const metadata = { title: "Tempahan baharu" };

export default async function TempahanBaru() {
  const pakej = await dapatkanSemuaPakej(await ciptaKlienPelayan());
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Tempahan baharu</h1>
        <p className="font-semibold text-dakwat-lembut">
          Tampal mesej tempahan dari WhatsApp untuk isi borang secara automatik, atau isi sendiri.
        </p>
      </div>
      <BorangTempahan pakej={pakej} />
    </div>
  );
}
