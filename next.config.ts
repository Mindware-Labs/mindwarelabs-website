import type { NextConfig } from "next";

/* Todo sale de la propia web. `unsafe-inline` hace falta para el script del
   tema, los de React y los estilos de las animaciones; `unsafe-eval` y las
   conexiones abiertas, solo en desarrollo. Si se añade un servicio externo
   (analítica, vídeo, tipografías), hay que darle permiso aquí. */
const dev = process.env.NODE_ENV === "development";
const policy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws: wss:" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  headers: async () => [{
    source: "/:path*",
    headers: [
      { key: "Content-Security-Policy", value: policy },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ],
  }],
  devIndicators: false,
  poweredByHeader: false,
  turbopack: {
    /* Turbopack todavía no lee las medidas de un AVIF y avisa por cada uno.
       Con `?url` lo emite tal cual y devuelve su dirección, con la huella del
       contenido en el nombre. */
    rules: { "*.avif": { condition: { query: "?url" }, type: "asset" } },
  },
};

export default nextConfig;
