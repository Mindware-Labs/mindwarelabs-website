import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  /* Las pantallas de proyectos llevan texto pequeño: necesitan más calidad. */
  images: { qualities: [75, 90] },
};

export default nextConfig;
