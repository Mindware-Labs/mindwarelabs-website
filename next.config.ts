import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  turbopack: {
    /* Turbopack todavía no lee las medidas de un AVIF y avisa por cada uno.
       Con `?url` lo emite tal cual y devuelve su dirección, con la huella del
       contenido en el nombre. De las fuentes se pide para adelantarlas. */
    rules: {
      "*.avif": { condition: { query: "?url" }, type: "asset" },
      "*.woff2": { condition: { query: "?url" }, type: "asset" },
    },
  },
};

export default nextConfig;
