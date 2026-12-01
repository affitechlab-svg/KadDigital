"use client";

/**
 * Eksport kad di PELAYAR: SVG -> PNG (kanvas). Font Google dibenamkan sebagai base64
 * kerana SVG yang dilukis sebagai <img> tidak boleh muat fon luar.
 */

const cache = new Map<string, Promise<string>>();

function keBase64(buf: ArrayBuffer): string {
  let s = "";
  const b = new Uint8Array(buf);
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Muat CSS Google Fonts & tukar setiap url() kepada data URI (subset latin sahaja). */
export function cssFonTerbenam(urlCss: string): Promise<string> {
  const ada = cache.get(urlCss);
  if (ada) return ada;
  const janji = (async () => {
    const css = await (await fetch(urlCss)).text();
    const blok = css.split(/(?=\/\*\s*[\w-]+\s*\*\/)/).filter((b) => /\/\*\s*latin(-ext)?\s*\*\//.test(b));
    const pilih = blok.length ? blok.join("\n") : css;
    const url = [...new Set([...pilih.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]!))];
    let hasil = pilih;
    for (const u of url) {
      const data = keBase64(await (await fetch(u)).arrayBuffer());
      hasil = hasil.split(u).join(`data:font/woff2;base64,${data}`);
    }
    return hasil;
  })();
  cache.set(urlCss, janji);
  janji.catch(() => cache.delete(urlCss));
  return janji;
}

export async function svgKePng(svg: string, lebarPx: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    img.decoding = "sync";
    await new Promise<void>((lulus, gagal) => {
      img.onload = () => lulus();
      img.onerror = () => gagal(new Error("Gagal melukis kad"));
      img.src = url;
    });
    const tinggi = Math.round((lebarPx * img.naturalHeight) / img.naturalWidth);
    const kanvas = document.createElement("canvas");
    kanvas.width = lebarPx;
    kanvas.height = tinggi;
    const ctx = kanvas.getContext("2d");
    if (!ctx) throw new Error("Kanvas tidak disokong");
    // Beri masa fon terbenam dimuatkan oleh enjin SVG
    await new Promise((r) => setTimeout(r, 150));
    ctx.drawImage(img, 0, 0, lebarPx, tinggi);
    return await new Promise<Blob>((lulus, gagal) =>
      kanvas.toBlob((b) => (b ? lulus(b) : gagal(new Error("Gagal jana PNG"))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function muatTurun(blob: Blob, namaFail: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = namaFail;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
