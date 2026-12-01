"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function BorangPin({ token, tajuk }: { token: string; tajuk: string }) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [ralat, setRalat] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState(false);

  async function hantar(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) return setRalat("PIN mesti 6 digit.");
    setSibuk(true);
    setRalat(null);
    const res = await fetch("/api/galeri/masuk", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, pin }),
    });
    setSibuk(false);
    if (!res.ok) {
      const d = (await res.json().catch(() => ({}))) as { ralat?: string };
      setRalat(d.ralat ?? "Gagal. Cuba lagi.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={hantar} className="kad mx-auto flex w-full max-w-sm flex-col gap-4 text-center" noValidate>
      <p className="text-5xl" aria-hidden="true">🔐</p>
      <h1 className="text-2xl font-bold">Galeri {tajuk}</h1>
      <p className="font-semibold text-dakwat-lembut">Masukkan PIN 6 digit yang dihantar melalui WhatsApp.</p>
      <label htmlFor="pin" className="sr-only">PIN</label>
      <input
        id="pin"
        className="input text-center font-tajuk text-3xl tracking-[0.4em]"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
        aria-invalid={!!ralat}
      />
      {ralat && <p className="ralat" role="alert">{ralat}</p>}
      <button className="butang-utama" disabled={sibuk}>{sibuk ? "Menyemak…" : "Buka galeri"}</button>
    </form>
  );
}
