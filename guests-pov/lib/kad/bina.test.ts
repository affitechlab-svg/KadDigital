import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { binaSvgKad, eskapXml, laluanQr, pecahBaris, teksLalai } from "@/lib/kad/bina";
import { SENARAI_TEMA, TEMA_RINGKAS, cariTema, urlGoogleFonts } from "@/lib/kad/tema";

const teks = teksLalai({ jenis_majlis: "Walimatul Urus", tajuk_majlis: "Aisyah & Hakim", tarikh: "14 Mac 2027", lokasi: "Shah Alam" });

describe("kad QR", () => {
  it("QR dijana dengan saiz modul sah", () => {
    const q = laluanQr("https://guestspov.my/u/abcdefghjk");
    expect(q.saiz).toBeGreaterThanOrEqual(21);
    expect(q.laluan).toMatch(/^M\d+ \d+h1v1h-1z/);
  });

  it("corak bucu lembut menghasilkan modul bulat", () => {
    const k = laluanQr("https://a/u/b", "kotak");
    const b = laluanQr("https://a/u/b", "bucu-lembut");
    expect(b.saiz).toBe(k.saiz);
    expect(b.laluan).toContain("a0.3 0.3");
    expect(k.laluan).not.toContain("a0.3");
  });

  it("teks dieskap (tiada suntikan markup)", () => {
    const svg = binaSvgKad({ tema: SENARAI_TEMA[0]!, teks: { ...teks, tajuk: "<script>x</script>" }, urlQr: "https://a/u/b" });
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&lt;script&gt;");
    expect(eskapXml(`a&"'`)).toBe("a&amp;&quot;&#39;");
  });

  it("pecah baris nama pasangan", () => {
    expect(pecahBaris("Nur Aisyah Humaira & Muhammad Hakim", 17, 2, true)).toEqual(["Nur Aisyah Humaira &", "Muhammad Hakim"]);
    expect(pecahBaris("Pendek", 17, 2)).toEqual(["Pendek"]);
  });

  it("pakej tanpa kad_tema sentiasa guna tema ringkas", () => {
    expect(cariTema("emas-klasik", false)).toBe(TEMA_RINGKAS);
    expect(cariTema("emas-klasik", true).kod).toBe("emas-klasik");
    expect(cariTema("tiada", true).kod).toBe("pastel-ceria");
  });

  it("URL Google Fonts", () => {
    expect(urlGoogleFonts([{ keluarga: "Cormorant Garamond", berat: 600, italik: true }])).toContain("family=Cormorant+Garamond:ital,wght@1,600");
  });

  it("semua tema menghasilkan SVG (disimpan untuk semakan visual jika SIMPAN_KAD ditetapkan)", () => {
    const dir = process.env.SIMPAN_KAD;
    if (dir) mkdirSync(dir, { recursive: true });
    for (const tema of [...SENARAI_TEMA, TEMA_RINGKAS]) {
      for (const gayaQr of ["kotak", "bucu-lembut"] as const) {
        const svg = binaSvgKad({ tema, teks, urlQr: "https://guestspov.my/u/abcdefghjk", gayaQr });
        expect(svg.startsWith("<svg")).toBe(true);
        if (dir) writeFileSync(join(dir, `${tema.kod}--${gayaQr}.svg`), svg);
      }
    }
  });
});
