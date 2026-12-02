"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Prop {
  token: string;
  jenis: "customer" | "admin";
  benarkanAwal: boolean;
  logAkses: string[]; // cap masa ISO akses admin, terbaru dahulu
}

function masa(iso: string): string {
  return new Date(iso).toLocaleString("ms-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kuala_Lumpur",
  });
}

/** Privasi galeri: kebenaran bantuan (customer sahaja), log akses admin, dan Kunci galeri. */
export function PanelPrivasi({ token, jenis, benarkanAwal, logAkses }: Prop) {
  const router = useRouter();
  const [benarkan, setBenarkan] = useState(benarkanAwal);
  const [sibuk, setSibuk] = useState(false);
  const [ralat, setRalat] = useState<string | null>(null);

  async function tukar() {
    const nilai = !benarkan;
    setBenarkan(nilai); // kemas kini serta-merta; patah balik jika gagal
    setSibuk(true);
    setRalat(null);
    const res = await fetch("/api/galeri/sokongan", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, benarkan: nilai }),
    }).catch(() => null);
    setSibuk(false);
    if (!res?.ok) {
      setBenarkan(!nilai);
      setRalat("Gagal simpan. Cuba lagi.");
    }
  }

  async function kunci() {
    await fetch("/api/galeri/keluar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    }).catch(() => null);
    router.refresh();
  }

  if (jenis === "admin") {
    return (
      <div className="kad flex flex-wrap items-center justify-between gap-3 border-2 border-mentega bg-mentega/40" role="status">
        <p className="font-bold">🛟 Mod bantuan admin: tuan rumah membenarkan akses ini, dan ia direkod. Akses tamat dalam 1 jam.</p>
        <button type="button" onClick={kunci} className="butang-kedua px-4 py-2 text-sm">Keluar mod bantuan</button>
      </div>
    );
  }

  return (
    <details className="kad">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-tajuk text-lg font-semibold">
        <span>🔐 Privasi galeri</span>
        <span className="text-sm font-bold text-dakwat-lembut">{benarkan ? "Bantuan: dibenarkan" : "Bantuan: tidak dibenarkan"}</span>
      </summary>
      <div className="mt-4 flex flex-col gap-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" className="mt-1 h-5 w-5 accent-koral" checked={benarkan} onChange={tukar} disabled={sibuk} />
          <span>
            <span className="block font-bold">Benarkan pasukan Guest&apos;s POV lihat galeri untuk bantuan</span>
            <span className="block text-sm font-semibold text-dakwat-lembut">
              Lalai: tidak dibenarkan. Hidupkan hanya bila anda minta bantuan (contoh: buang gambar tak sesuai). Setiap akses
              direkod di bawah. Matikan bila selesai.
            </span>
          </span>
        </label>
        {ralat && <p className="ralat" role="alert">{ralat}</p>}
        <div>
          <p className="text-sm font-extrabold">Rekod akses pasukan Guest&apos;s POV</p>
          {logAkses.length === 0 ? (
            <p className="text-sm font-semibold text-dakwat-lembut">Tiada. Galeri anda belum pernah dibuka oleh pasukan kami.</p>
          ) : (
            <ul className="mt-1 list-disc pl-5 text-sm font-semibold text-dakwat-lembut">
              {logAkses.map((t) => <li key={t}>Dibuka pada {masa(t)}</li>)}
            </ul>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-garis pt-4">
          <button type="button" onClick={kunci} className="butang-kedua px-4 py-2 text-sm">🔒 Kunci galeri</button>
          <p className="text-sm font-semibold text-dakwat-lembut">PIN akan diminta semula di telefon ini. Guna bila meminjam telefon orang lain.</p>
        </div>
      </div>
    </details>
  );
}
