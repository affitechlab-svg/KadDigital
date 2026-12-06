import { describe, expect, it } from "vitest";
import { ringkasSumber } from "@/lib/lead";
import { asalDibenarkan, skemaKemasLead, skemaLawatan, skemaLeadMasuk } from "@/lib/skema/lead";
import { normalSumber } from "@/lib/util/sumber";
import { hariIniMy, hariLagi } from "@/lib/util/tarikh";
import { binaMesejSusulan } from "@/lib/util/whatsapp";

const leadSah = {
  pakej_kod: "popular",
  nama_customer: "Aina",
  telefon: "012-345 6789",
  jenis_majlis: "Perkahwinan",
  tajuk_majlis: "Aina & Hakim",
  tarikh_majlis: "2026-12-08",
  lokasi: "Shah Alam",
  anggaran_tetamu: "",
  catatan: "",
  sumber: "TikTok Akaun 2!",
  kempen: "",
  laman: "",
};

describe("sumber & skema lead", () => {
  it("normalSumber bersihkan nilai, kosong jadi lalai", () => {
    expect(normalSumber("TikTok Akaun 2!")).toBe("tiktok-akaun-2");
    expect(normalSumber("  ")).toBe("terus");
    expect(normalSumber(undefined, 40, null)).toBeNull();
    expect(normalSumber("a".repeat(50))).toHaveLength(30);
  });

  it("lead sah: telefon dinormalkan, sumber dibersihkan, medan kosong jadi null", () => {
    const h = skemaLeadMasuk.parse(leadSah);
    expect(h.telefon).toBe("60123456789");
    expect(h.sumber).toBe("tiktok-akaun-2");
    expect(h.kempen).toBeNull();
    expect(h.anggaran_tetamu).toBeNull();
  });

  it("lead ditolak: perangkap bot diisi, pakej salah, telefon tidak sah", () => {
    expect(skemaLeadMasuk.safeParse({ ...leadSah, laman: "spam" }).success).toBe(false);
    expect(skemaLeadMasuk.safeParse({ ...leadSah, pakej_kod: "emas" }).success).toBe(false);
    expect(skemaLeadMasuk.safeParse({ ...leadSah, telefon: "abc" }).success).toBe(false);
  });

  it("lawatan & kemas kini status", () => {
    expect(skemaLawatan.parse({ sumber: "IG" }).sumber).toBe("ig");
    expect(skemaLawatan.parse({}).sumber).toBe("terus");
    expect(skemaKemasLead.safeParse({ id: "00000000-0000-4000-8000-000000000000", status: "dihubungi" }).success).toBe(true);
    expect(skemaKemasLead.safeParse({ id: "00000000-0000-4000-8000-000000000000", status: "dibayar" }).success).toBe(false);
  });

  it("asal landing dibenarkan hanya jika dalam senarai env", () => {
    const env = "https://guestspov.blogspot.com, https://www.guestspov.my/";
    expect(asalDibenarkan("https://guestspov.blogspot.com", env)).toBe(true);
    expect(asalDibenarkan("https://www.guestspov.my", env)).toBe(true);
    expect(asalDibenarkan("https://jahat.com", env)).toBe(false);
    expect(asalDibenarkan(null, env)).toBe(false);
    expect(asalDibenarkan("https://guestspov.blogspot.com", undefined)).toBe(false);
  });
});

describe("ringkasan sumber", () => {
  it("kira lawatan 7/30 hari, leads, tempahan & kadar", () => {
    const r = ringkasSumber(
      [
        { tarikh: "2026-12-01", sumber: "tiktok", bil: 40 },
        { tarikh: "2026-11-10", sumber: "tiktok", bil: 60 },
        { tarikh: "2026-12-05", sumber: "ig", bil: 10 },
      ],
      [
        { sumber: "tiktok", status: "jadi_tempahan" },
        { sumber: "tiktok", status: "baru" },
        { sumber: "fb", status: "baru" },
      ],
      "2026-11-30",
    );
    const tiktok = r.find((b) => b.sumber === "tiktok");
    expect(tiktok).toMatchObject({ lawatan7: 40, lawatan30: 100, lead30: 2, tempahan30: 1, kadar: 2 });
    expect(r.find((b) => b.sumber === "fb")?.kadar).toBeNull();
    expect(r[0]?.sumber).toBe("tiktok");
  });
});

describe("tarikh & mesej susulan", () => {
  it("hariLagi ikut waktu Malaysia", () => {
    const kini = new Date("2026-12-05T20:00:00Z"); // 6 Dis 04:00 MYT
    expect(hariIniMy(0, kini)).toBe("2026-12-06");
    expect(hariLagi("2026-12-08", kini)).toBe(2);
    expect(hariLagi("2026-12-06", kini)).toBe(0);
    expect(hariLagi("2026-12-01", kini)).toBeLessThan(0);
  });

  it("mesej susulan sebut pakej & majlis", () => {
    const m = binaMesejSusulan({ namaCustomer: "Aina", tajukMajlis: "Aina & Hakim", tarikhMajlis: "8 Dis 2026", namaPakej: "Popular" });
    expect(m).toContain("Assalamualaikum Aina");
    expect(m).toContain("*Popular* untuk majlis Aina & Hakim (8 Dis 2026)");
    expect(binaMesejSusulan({ namaCustomer: "B", tajukMajlis: "", tarikhMajlis: null, namaPakej: "Mini" })).toContain("pakej *Mini*.");
  });
});
