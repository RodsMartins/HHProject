import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Les codes participants sont dans l'URL : ne jamais les transmettre via Referer.
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), geolocation=(), payment=(), usb=()",
  },
];

const config: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["pg", "pgpass", "bcryptjs"],
  // next/image n'est pas utilisé : désactive l'optimiseur /_next/image (surface d'attaque, cf. GHSA-2464 / GHSA-2xp9).
  images: { unoptimized: true },
  experimental: {
    serverActions: { bodySizeLimit: "25mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default config;
