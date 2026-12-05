import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Projek ini duduk dalam repo KadDigital — tetapkan akar sendiri supaya Next tidak
  // tersilap guna lockfile root KadDigital semasa build/deploy.
  outputFileTracingRoot: path.join(__dirname),
  // Upload gambar QR DuitNow (maks 2MB) melalui server action di /admin/tetapan.
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
};

export default nextConfig;
