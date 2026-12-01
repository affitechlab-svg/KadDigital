import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { binaCsvCaption, crc32, janaZip, namaFailSelamat, pecahIkutSaiz } from "@/lib/util/zip";

describe("ZIP", () => {
  it("CRC32 nilai rujukan", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });

  it("arkib boleh diuji & dibuka oleh unzip", async () => {
    const enc = new TextEncoder();
    const cebisan: Uint8Array[] = [];
    for await (const c of janaZip([
      { nama: "01-Mak-Long.jpg", data: async () => enc.encode("gambar satu") },
      { nama: "ucapan/caption.csv", data: async () => binaCsvCaption([{ fail: "01.jpg", nama: "Mak \"Long\"", caption: "Tahniah, semoga bahagia!", masa: "x" }]) },
      { nama: "kosong.txt", data: async () => new Uint8Array(0) },
    ])) cebisan.push(c);
    const dir = mkdtempSync(join(tmpdir(), "zip-"));
    const fail = join(dir, "ujian.zip");
    writeFileSync(fail, Buffer.concat(cebisan));
    const hasil = execFileSync("unzip", ["-t", fail]).toString();
    expect(hasil).toContain("No errors detected");
    expect(execFileSync("unzip", ["-p", fail, "01-Mak-Long.jpg"]).toString()).toBe("gambar satu");
    expect(execFileSync("unzip", ["-p", fail, "ucapan/caption.csv"]).toString()).toContain('"Mak ""Long"""');
  });

  it("pecah ikut saiz", () => {
    const f = [{ saiz_bait: 6 }, { saiz_bait: 5 }, { saiz_bait: 4 }, { saiz_bait: 20 }];
    expect(pecahIkutSaiz(f, 10).map((k) => k.length)).toEqual([1, 2, 1]);
  });

  it("nama fail selamat", () => {
    expect(namaFailSelamat("Mak Long / Ros!!")).toBe("Mak-Long-Ros");
    expect(namaFailSelamat("💖")).toBe("tetamu");
  });
});
