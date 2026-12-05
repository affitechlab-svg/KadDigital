"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { simpanTetapanBayaran, type KeadaanTetapan } from "@/app/admin/tindakan-bayaran";
import type { TetapanBayaran } from "@/lib/jenis";

interface Prop {
  tetapan: TetapanBayaran;
  urlQr: string | null;
}

type PropMedan = { nama: keyof TetapanBayaran; label: string; nilai: string | number; ralat?: string } & React.InputHTMLAttributes<HTMLInputElement>;

function Medan({ nama, label, nilai, ralat, ...lain }: PropMedan) {
  return (
    <div>
      <label className="label" htmlFor={nama}>{label}</label>
      <input id={nama} name={nama} className="input" defaultValue={nilai} {...lain} />
      {ralat && <p className="ralat">{ralat}</p>}
    </div>
  );
}

export function BorangTetapanBayaran({ tetapan, urlQr }: Prop) {
  const [k, tindakan, sibuk] = useActionState<KeadaanTetapan, FormData>(simpanTetapanBayaran, {});
  const [pratonton, setPratonton] = useState<string | null>(null);
  const [buang, setBuang] = useState(false);
  const qrDipapar = pratonton ?? (buang ? null : urlQr);

  return (
    <form action={tindakan} className="grid gap-6 lg:grid-cols-2">
      <fieldset className="kad flex flex-col gap-4">
        <legend className="sr-only">Akaun bank</legend>
        <h2 className="text-xl font-bold">🏦 Online Banking</h2>
        <Medan ralat={k.ralat?.nama_bank} nama="nama_bank" label="Nama bank" nilai={tetapan.nama_bank} placeholder="cth: Maybank" />
        <Medan ralat={k.ralat?.no_akaun} nama="no_akaun" label="No akaun" nilai={tetapan.no_akaun} inputMode="numeric" placeholder="cth: 5641 2345 6789" />
        <Medan ralat={k.ralat?.nama_pemegang} nama="nama_pemegang" label="Nama pemegang akaun" nilai={tetapan.nama_pemegang} placeholder="Seperti dalam akaun bank" />
        <div>
          <label className="label" htmlFor="catatan">Catatan untuk customer (pilihan)</label>
          <textarea id="catatan" name="catatan" className="input min-h-20" defaultValue={tetapan.catatan} maxLength={300} placeholder="cth: Sila letak kod tempahan sebagai rujukan." />
          {k.ralat?.catatan && <p className="ralat">{k.ralat.catatan}</p>}
        </div>
      </fieldset>

      <fieldset className="kad flex flex-col gap-4">
        <legend className="sr-only">DuitNow QR</legend>
        <h2 className="text-xl font-bold">📱 DuitNow QR</h2>
        <p className="text-sm font-semibold text-dakwat-lembut">
          Upload gambar QR DuitNow akaun anda (dari app bank → &ldquo;Terima wang / My QR&rdquo;). Customer nampak QR ini
          dengan pemasa di halaman bayaran.
        </p>
        <div className="flex items-start gap-4">
          <div className="grid size-36 shrink-0 place-items-center overflow-hidden rounded-2xl border border-garis bg-latar-2">
            {qrDipapar ? (
              <Image src={qrDipapar} alt="QR DuitNow" width={144} height={144} unoptimized className="size-full object-contain" />
            ) : (
              <span className="px-2 text-center text-xs font-bold text-dakwat-lembut">Tiada QR</span>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <input
              aria-label="Gambar QR DuitNow"
              type="file"
              name="qr"
              accept="image/jpeg,image/png,image/webp"
              className="text-sm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setPratonton(f ? URL.createObjectURL(f) : null);
              }}
            />
            {urlQr && !pratonton && (
              <label className="flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={buang} onChange={(e) => setBuang(e.target.checked)} /> Buang QR
              </label>
            )}
            <input type="hidden" name="buang_qr" value={buang ? "ya" : "tidak"} />
            {k.ralat?.qr && <p className="ralat">{k.ralat.qr}</p>}
          </div>
        </div>
        <Medan ralat={k.ralat?.minit_qr} nama="minit_qr" label="Pemasa QR (minit)" nilai={tetapan.minit_qr} type="number" min={1} max={60} />
        <p className="text-xs font-semibold text-dakwat-lembut">
          Pemasa hanya menyembunyikan QR di halaman bayaran selepas tamat (customer boleh tekan untuk papar semula). Ia
          tidak membatalkan QR di bank. Anda tetap perlu semak wang masuk sebelum tekan &ldquo;Tandakan dibayar&rdquo;.
        </p>
      </fieldset>

      <fieldset className="kad flex flex-col gap-4 lg:col-span-2">
        <legend className="sr-only">Maklumat perniagaan</legend>
        <h2 className="text-xl font-bold">🧾 Maklumat perniagaan (kepala invois)</h2>
        <p className="text-sm font-semibold text-dakwat-lembut">
          Dicetak pada invois yang dijana bila tempahan disahkan dibayar. Medan kosong tidak dipaparkan.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <Medan ralat={k.ralat?.nama_perniagaan} nama="nama_perniagaan" label="Nama perniagaan" nilai={tetapan.nama_perniagaan} required />
          <Medan ralat={k.ralat?.no_ssm} nama="no_ssm" label="No pendaftaran SSM (pilihan)" nilai={tetapan.no_ssm} placeholder="cth: 202503123456 (JM1234567-X)" />
          <Medan ralat={k.ralat?.emel} nama="emel" label="E-mel (pilihan)" nilai={tetapan.emel} type="email" />
          <Medan ralat={k.ralat?.telefon} nama="telefon" label="No telefon (pilihan)" nilai={tetapan.telefon} inputMode="tel" placeholder="cth: 011-3689 8377" />
          <div className="md:col-span-2">
            <label className="label" htmlFor="alamat">Alamat (pilihan)</label>
            <textarea id="alamat" name="alamat" className="input min-h-20" defaultValue={tetapan.alamat} maxLength={250} />
            {k.ralat?.alamat && <p className="ralat">{k.ralat.alamat}</p>}
          </div>
          <Medan ralat={k.ralat?.nota_cukai} nama="nota_cukai" label="Nota cukai (pilihan)" nilai={tetapan.nota_cukai} placeholder="cth: Tidak berdaftar di bawah SST" />
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
        <button className="butang-utama" disabled={sibuk}>{sibuk ? "Menyimpan…" : "Simpan tetapan bayaran"}</button>
        {k.mesej && <p className={k.ok ? "font-bold text-wa" : "ralat"} role="status">{k.mesej}</p>}
      </div>
    </form>
  );
}
