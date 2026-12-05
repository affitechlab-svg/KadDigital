import { describe, expect, it } from "vitest";
import { hashPin, janaPin, janaSlug, janaToken, sahkanKukiGaleri, sahkanPin, tandatanganKukiGaleri } from "@/lib/util/keselamatan";
import { formatRinggit, formatTarikh, kiraTarikhPesanan } from "@/lib/util/tarikh";
import { skemaMulaResit, skemaSahResit, skemaTetapanBayaran } from "@/lib/skema/bayar";
import { binaMesejHantar, binaMesejInvois, huraiMesejTempahan, normalTelefon, pautanWhatsApp } from "@/lib/util/whatsapp";

const RAHSIA = "x".repeat(40);

describe("PIN & token", () => {
  it("PIN 6 digit, hash boleh disahkan, PIN salah ditolak", () => {
    const pin = janaPin();
    expect(pin).toMatch(/^\d{6}$/);
    const h = hashPin(pin);
    expect(h).not.toContain(pin);
    expect(sahkanPin(pin, h)).toBe(true);
    expect(sahkanPin(pin === "000000" ? "111111" : "000000", h)).toBe(false);
    expect(sahkanPin("abc", h)).toBe(false);
    expect(sahkanPin(pin, null)).toBe(false);
  });

  it("slug & token unik dan panjang betul", () => {
    expect(janaSlug()).toMatch(/^[a-z2-9]{10}$/);
    expect(janaToken()).toHaveLength(24);
    expect(janaToken()).not.toBe(janaToken());
  });

  it("kuki galeri: sah, tamat tempoh, token lain, diubah, jenis", () => {
    const tamat = Date.now() + 60_000;
    const k = tandatanganKukiGaleri(RAHSIA, "tokenA", tamat);
    expect(sahkanKukiGaleri(RAHSIA, k, "tokenA")).toBe("customer");
    expect(sahkanKukiGaleri(RAHSIA, k, "tokenB")).toBeNull();
    expect(sahkanKukiGaleri(RAHSIA, k, "tokenA", tamat + 1)).toBeNull();
    expect(sahkanKukiGaleri("y".repeat(40), k, "tokenA")).toBeNull();
    expect(sahkanKukiGaleri(RAHSIA, k.replace(String(tamat), String(tamat + 999_999)), "tokenA")).toBeNull();
    expect(sahkanKukiGaleri(RAHSIA, undefined, "tokenA")).toBeNull();
    const ka = tandatanganKukiGaleri(RAHSIA, "tokenA", tamat, "admin");
    expect(sahkanKukiGaleri(RAHSIA, ka, "tokenA")).toBe("admin");
    // tukar jenis admin -> customer tanpa tandatangan baharu mesti gagal
    expect(sahkanKukiGaleri(RAHSIA, ka.replace(".a.", ".c."), "tokenA")).toBeNull();
  });
});

describe("tarikh", () => {
  it("tutup upload 7 hari selepas majlis 23:59 MYT; simpanan dikira SELEPAS upload ditutup", () => {
    const t = kiraTarikhPesanan("2027-03-14", 14);
    expect(t.upload_tutup_pada).toBe("2027-03-21T15:59:59.000Z");
    expect(t.simpan_hingga).toBe("2027-04-04T15:59:59.000Z");
    expect(Date.parse(t.simpan_hingga)).toBeGreaterThan(Date.parse(t.upload_tutup_pada));
  });

  it("format", () => {
    expect(formatTarikh("2027-03-14")).toBe("14 Mac 2027");
    expect(formatTarikh("2027-03-21T15:59:59.000Z", true)).toBe("21 Mac 2027");
    expect(formatRinggit(9900)).toBe("RM99");
    expect(formatRinggit(2950)).toBe("RM29.50");
  });
});

describe("WhatsApp", () => {
  it("normal telefon", () => {
    expect(normalTelefon("012-345 6789")).toBe("60123456789");
    expect(normalTelefon("+60 11-3689 8377")).toBe("601136898377");
    expect(normalTelefon("123")).toBeNull();
  });

  it("hurai mesej tempahan dari landing page", () => {
    const mesej = [
      "*TEMPAHAN BAHARU — Guest's POV*",
      "",
      "*Pakej:* Premium (RM199)",
      "",
      "*Nama:* Siti Aminah",
      "*Telefon:* 012-345 6789",
      "",
      "*Jenis majlis:* Perkahwinan",
      "*Nama majlis:* Aisyah & Hakim",
      "*Tarikh:* 14 Mac 2027",
      "*Lokasi:* Dewan Seri Melati, Shah Alam",
      "*Anggaran tetamu:* 300 – 700",
      "",
      "*Catatan:* Tema sage green",
      "",
      "Mohon sahkan tempahan saya. Terima kasih!",
    ].join("\n");
    expect(huraiMesejTempahan(mesej)).toEqual({
      pakej_kod: "premium",
      nama_customer: "Siti Aminah",
      telefon: "60123456789",
      jenis_majlis: "Perkahwinan",
      tajuk_majlis: "Aisyah & Hakim",
      tarikh_majlis: "2027-03-14",
      lokasi: "Dewan Seri Melati, Shah Alam",
      anggaran_tetamu: "300 – 700",
      catatan: "Tema sage green",
    });
  });

  it("hurai nama 4 pakej baharu", () => {
    for (const [teks, kod] of [["Mini (RM10)", "mini"], ["Asas (RM39)", "asas"], ["Popular (RM69)", "popular"], ["Premium (RM89)", "premium"]] as const) {
      expect(huraiMesejTempahan(`*Pakej:* ${teks}`).pakej_kod).toBe(kod);
    }
  });

  it("mesej hantar mengandungi semua pautan & PIN", () => {
    const m = binaMesejHantar({
      namaCustomer: "Siti",
      kodRujukan: "GP-1001",
      tajukMajlis: "Aisyah & Hakim",
      pautanKad: "https://x/kad/T",
      pautanUpload: "https://x/u/s",
      pautanGaleri: "https://x/g/T",
      pin: "123456",
      tarikhTutupUpload: "21 Mac 2027",
      tarikhSimpanHingga: "28 Mac 2027",
      pautanSlaid: "https://x/s/T",
      pautanInvois: "https://x/invois/B",
    });
    for (const s of ["GP-1001", "https://x/kad/T", "https://x/u/s", "https://x/g/T", "123456", "https://x/s/T", "28 Mac 2027", "https://x/invois/B"]) {
      expect(m).toContain(s);
    }
    expect(pautanWhatsApp("60123456789", "a b&c")).toBe("https://wa.me/60123456789?text=a%20b%26c");
  });
});

describe("Invois & bayaran", () => {
  const asas = {
    namaCustomer: "Siti",
    kodRujukan: "GP-1002",
    tajukMajlis: "Aisyah & Hakim",
    tarikhMajlis: "14 Mac 2027",
    namaPakej: "Popular",
    jumlah: formatRinggit(6900),
    pautanBayar: "https://contoh.my/bayar/ABCDEFGHJKLMNPQRSTUVWXYZ",
  };

  it("invois: jumlah, bank, QR & pautan bayaran", () => {
    const t = binaMesejInvois({ ...asas, bank: { nama: "Maybank", noAkaun: "5641 2345 6789", pemegang: "Guest's POV" }, adaQr: true });
    expect(t).toContain("*Jumlah: RM69*");
    expect(t).toContain("No akaun: 5641 2345 6789");
    expect(t).toContain("Rujukan: GP-1002");
    expect(t).toContain("DuitNow QR");
    expect(t).toContain(asas.pautanBayar);
  });

  it("invois tanpa bank & QR: tiada seksyen bank", () => {
    const t = binaMesejInvois({ ...asas, adaQr: false });
    expect(t).not.toContain("Online Banking");
    expect(t).not.toContain("DuitNow");
    expect(t).toContain("upload resit");
  });

  it("skema resit: MIME, saiz & laluan disemak", () => {
    const token = "A".repeat(24);
    expect(skemaMulaResit.safeParse({ token, kaedah: "bank", jenis_mime: "application/pdf", saiz: 1000 }).success).toBe(true);
    expect(skemaMulaResit.safeParse({ token, kaedah: "bank", jenis_mime: "image/gif", saiz: 1000 }).success).toBe(false);
    expect(skemaMulaResit.safeParse({ token, kaedah: "bank", jenis_mime: "image/png", saiz: 6 * 1024 * 1024 }).success).toBe(false);
    const id = "11111111-1111-1111-1111-111111111111";
    expect(skemaSahResit.safeParse({ token, kaedah: "duitnow", laluan: `resit/${id}/${id}.jpg` }).success).toBe(true);
    expect(skemaSahResit.safeParse({ token, kaedah: "duitnow", laluan: `../${id}/${id}.jpg` }).success).toBe(false);
  });

  it("skema tetapan: no akaun nombor sahaja, minit 1–60", () => {
    const asasT = { nama_bank: "Maybank", no_akaun: "5641 2345", nama_pemegang: "X", catatan: "", minit_qr: "5", nama_perniagaan: "Guest's POV", no_ssm: "", alamat: "", emel: "", telefon: "", nota_cukai: "" };
    expect(skemaTetapanBayaran.safeParse({ ...asasT, emel: "bukan-emel" }).success).toBe(false);
    expect(skemaTetapanBayaran.safeParse({ ...asasT, nama_perniagaan: "" }).success).toBe(false);
    expect(skemaTetapanBayaran.safeParse(asasT).success).toBe(true);
    expect(skemaTetapanBayaran.safeParse({ ...asasT, no_akaun: "abc" }).success).toBe(false);
    expect(skemaTetapanBayaran.safeParse({ ...asasT, minit_qr: "0" }).success).toBe(false);
  });
});
