"use client";

/** Buka dialog cetak pelayar: pilih "Simpan sebagai PDF" untuk dapatkan fail PDF. */
export function ButangCetak() {
  return (
    <button type="button" onClick={() => window.print()} className="w-full rounded-md border-2 border-black bg-black px-4 py-3 font-bold text-white sm:w-auto">
      🖨️ Cetak / Simpan PDF
    </button>
  );
}
