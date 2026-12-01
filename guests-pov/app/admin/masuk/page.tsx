"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Logo } from "@/komponen/Logo";
import { ciptaKlienPelayar } from "@/lib/supabase/pelayar";

const skema = z.object({
  emel: z.string().trim().email("E-mel tidak sah"),
  kataLaluan: z.string().min(6, "Kata laluan terlalu pendek"),
});

export default function HalamanMasuk() {
  const router = useRouter();
  const [ralat, setRalat] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState(false);

  async function hantar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const hasil = skema.safeParse({ emel: fd.get("emel"), kataLaluan: fd.get("kataLaluan") });
    if (!hasil.success) {
      setRalat(hasil.error.issues[0]?.message ?? "Data tidak sah");
      return;
    }
    setSibuk(true);
    setRalat(null);
    const { error } = await ciptaKlienPelayar().auth.signInWithPassword({
      email: hasil.data.emel,
      password: hasil.data.kataLaluan,
    });
    setSibuk(false);
    if (error) {
      setRalat("E-mel atau kata laluan salah.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-5">
      <Logo />
      <form onSubmit={hantar} className="kad flex flex-col gap-4" noValidate>
        <h1 className="text-2xl font-bold">Log masuk admin</h1>
        <div>
          <label className="label" htmlFor="emel">E-mel</label>
          <input className="input" id="emel" name="emel" type="email" autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="kataLaluan">Kata laluan</label>
          <input className="input" id="kataLaluan" name="kataLaluan" type="password" autoComplete="current-password" required />
        </div>
        {ralat && <p className="ralat" role="alert">{ralat}</p>}
        <button className="butang-utama" disabled={sibuk}>{sibuk ? "Sedang masuk…" : "Masuk"}</button>
      </form>
    </main>
  );
}
