import Link from "next/link";
import { prosesTamatTempoh } from "@/app/admin/tindakan";
import { LencanaStatus } from "@/komponen/LencanaStatus";
import type { Pesanan, StatusPesanan } from "@/lib/jenis";
import { ciptaKlienPelayan } from "@/lib/supabase/pelayan";
import { formatRinggit, formatTarikh } from "@/lib/util/tarikh";

export const metadata = { title: "Tempahan" };

const TAPIS: { nilai: StatusPesanan | "semua" | "resit"; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "resit", label: "🧾 Resit perlu disemak" },
  { nilai: "baru", label: "Menunggu bayaran" },
  { nilai: "aktif", label: "Aktif" },
  { nilai: "tamat", label: "Tamat" },
  { nilai: "batal", label: "Batal" },
];

export default async function SenaraiTempahan({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; diproses?: string }>;
}) {
  const { status = "semua", q = "", diproses } = await searchParams;
  const sb = await ciptaKlienPelayan();
  let kueri = sb.from("pesanan").select("*").limit(200);
  if (status === "resit") {
    // Customer dah upload resit, admin belum sahkan bayaran. Resit terbaru di atas.
    kueri = kueri.eq("status", "baru").not("resit_laluan", "is", null).order("resit_dihantar_pada", { ascending: false });
  } else {
    kueri = kueri.order("tarikh_majlis", { ascending: true });
    if (status !== "semua" && TAPIS.some((t) => t.nilai === status)) kueri = kueri.eq("status", status);
  }
  const cari = q.trim().replace(/[%,()]/g, "").slice(0, 40);
  if (cari) kueri = kueri.or(`nama_customer.ilike.%${cari}%,tajuk_majlis.ilike.%${cari}%,kod_rujukan.ilike.%${cari}%,telefon.ilike.%${cari}%`);
  const { data, error } = await kueri;
  const senarai = (data ?? []) as Pesanan[];
  const { count: bilResit } = await sb
    .from("pesanan")
    .select("id", { count: "exact", head: true })
    .eq("status", "baru")
    .not("resit_laluan", "is", null);
  const { count: bilLead } = await sb.from("lead").select("id", { count: "exact", head: true }).eq("status", "baru");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Tempahan</h1>
          <p className="font-semibold text-dakwat-lembut">{senarai.length} tempahan dipaparkan</p>
        </div>
        <form action={prosesTamatTempoh}>
          <button className="butang-kedua text-sm" title="Tamatkan pesanan yang lepas tempoh simpanan dan padam fail mereka">
            Proses tamat tempoh
          </button>
        </form>
      </div>

      {!!bilResit && status !== "resit" && (
        <Link href="/admin?status=resit" className="kad flex items-center justify-between gap-3 border-2 border-wa bg-pudina/60 font-bold" role="status">
          <span>🧾 {bilResit} resit menunggu semakan</span>
          <span className="shrink-0 text-sm underline">Semak sekarang →</span>
        </Link>
      )}
      {!!bilLead && (
        <Link href="/admin/leads?status=baru" className="kad flex items-center justify-between gap-3 border-2 border-koral bg-pic/50 font-bold" role="status">
          <span>📇 {bilLead} lead baharu belum dihubungi</span>
          <span className="shrink-0 text-sm underline">Follow up →</span>
        </Link>
      )}
      {diproses !== undefined && (
        <p className="kad bg-pudina font-bold" role="status">{diproses} pesanan ditamatkan dan fail dipadam.</p>
      )}
      {error && <p className="ralat" role="alert">Gagal memuatkan: {error.message}</p>}

      <form className="flex flex-wrap gap-2" role="search">
        <input className="input max-w-xs" name="q" defaultValue={q} placeholder="Cari nama, majlis, kod, telefon" aria-label="Cari" />
        <input type="hidden" name="status" value={status} />
        <button className="butang-kedua">Cari</button>
      </form>

      <nav className="flex flex-wrap gap-2" aria-label="Tapis status">
        {TAPIS.map((t) => (
          <Link
            key={t.nilai}
            href={{ pathname: "/admin", query: { status: t.nilai, ...(q ? { q } : {}) } }}
            className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${status === t.nilai ? "border-dakwat bg-dakwat text-white" : "border-garis bg-permukaan"}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {senarai.length === 0 ? (
        <div className="kad text-center">
          <p className="text-4xl" aria-hidden="true">📭</p>
          <p className="mt-2 font-bold">Tiada tempahan di sini.</p>
          <Link href="/admin/tempahan/baru" className="butang-utama mt-4">+ Tempahan baharu</Link>
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {senarai.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/tempahan/${p.id}`} className="kad flex flex-col gap-2 transition-shadow hover:shadow-lg">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-dakwat-lembut">{p.kod_rujukan} · {p.jenis_majlis}</p>
                    <p className="truncate font-tajuk text-xl font-semibold">{p.tajuk_majlis}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <LencanaStatus status={p.status} />
                    {p.status === "baru" && p.resit_laluan && (
                      <span className="rounded-full bg-pudina px-2 py-0.5 text-xs font-extrabold">🧾 Resit diterima</span>
                    )}
                  </div>
                </div>
                <p className="text-sm font-semibold text-dakwat-lembut">
                  📅 {formatTarikh(p.tarikh_majlis)} · 👤 {p.nama_customer} · 🏷️ {p.pakej_kod} {formatRinggit(p.harga_sen)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
