import Link from "next/link";
import { logKeluar } from "@/app/admin/tindakan";
import { Logo } from "@/komponen/Logo";

export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-garis bg-latar/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
          <Link href="/admin" aria-label="Senarai tempahan"><Logo kecil /></Link>
          <nav className="flex items-center gap-2 text-sm font-bold">
            <Link className="rounded-full px-3 py-2 text-dakwat-lembut hover:text-dakwat" href="/admin/leads">📇 Leads</Link>
            <Link className="rounded-full px-3 py-2 text-dakwat-lembut hover:text-dakwat" href="/admin/tetapan">💳 Bayaran</Link>
            <Link className="butang-utama px-4 py-2 text-sm" href="/admin/tempahan/baru">+ Tempahan</Link>
            <form action={logKeluar}>
              <button className="rounded-full px-3 py-2 text-dakwat-lembut hover:text-dakwat">Keluar</button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
}
