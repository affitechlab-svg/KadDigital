"use client";

/** Jana thumbnail JPEG (maks 800px) di pelayar. Pulang null jika format tidak disokong (cth HEIC di Chrome). */
export async function janaKecil(fail: File, maks = 800): Promise<Blob | null> {
  if (!fail.type.startsWith("image/")) return null;
  try {
    const bmp = await createImageBitmap(fail, { imageOrientation: "from-image" });
    const skala = Math.min(1, maks / Math.max(bmp.width, bmp.height));
    const kanvas = document.createElement("canvas");
    kanvas.width = Math.round(bmp.width * skala);
    kanvas.height = Math.round(bmp.height * skala);
    kanvas.getContext("2d")?.drawImage(bmp, 0, 0, kanvas.width, kanvas.height);
    bmp.close();
    return await new Promise<Blob | null>((lulus) => kanvas.toBlob(lulus, "image/jpeg", 0.8));
  } catch {
    return null;
  }
}

/** Jalankan tugasan dengan had serentak. */
export async function serentak<T>(tugas: (() => Promise<T>)[], had: number): Promise<T[]> {
  const hasil: T[] = new Array(tugas.length);
  let i = 0;
  const pekerja = Array.from({ length: Math.min(had, tugas.length) }, async () => {
    while (i < tugas.length) {
      const n = i++;
      hasil[n] = await tugas[n]!();
    }
  });
  await Promise.all(pekerja);
  return hasil;
}
