import type { StatusPesanan } from "@/lib/jenis";

const GAYA: Record<StatusPesanan, { label: string; kelas: string }> = {
  baru: { label: "Menunggu bayaran", kelas: "bg-mentega text-dakwat" },
  aktif: { label: "Aktif", kelas: "bg-pudina text-dakwat" },
  tamat: { label: "Tamat", kelas: "bg-garis text-dakwat-lembut" },
  batal: { label: "Batal", kelas: "bg-pic text-bahaya" },
};

export function LencanaStatus({ status }: { status: StatusPesanan }) {
  const g = GAYA[status];
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold ${g.kelas}`}>{g.label}</span>;
}
