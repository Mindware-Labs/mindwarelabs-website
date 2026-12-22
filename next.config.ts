import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  /* Los recursos del hero no llevan huella en el nombre: un día de caché evita
     revalidarlos en cada visita sin retener mucho una versión anterior. */
  headers: async () => [
    {
      source: "/media/hero/:file*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
    },
  ],
};

export default nextConfig;
