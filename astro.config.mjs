import { defineConfig } from "astro/config";
import { negotiation } from "./server/integration.ts";
import { shortName } from "./server/names.ts";
import { SITE_URL } from "./src/lib/site.ts";

/* En desarrollo las clases conservan su nombre, para leerlas en el inspector. */
const building = process.argv.includes("build");

export default defineConfig({
  site: SITE_URL,
  output: "static",
  /* El desarrollo y la vista previa usan el mismo puerto: el 3000 es del
     proyecto de Next.js. */
  server: { port: 4321 },
  devToolbar: { enabled: false },
  /* Cada visita recibe un documento: los estilos van dentro y no hay ninguna
     petición que retrase la primera pintura. Ver PERFORMANCE.md. */
  build: { inlineStylesheets: "always" },
  integrations: [negotiation()],
  vite: {
    css: { modules: building ? { generateScopedName: shortName } : {} },
    build: {
      /* Imágenes, fuentes y guiones conservan su propio archivo, con la huella
         del contenido en el nombre. */
      assetsInlineLimit: 0,
      /* Los navegadores que admitía la versión de Next.js. */
      cssTarget: ["chrome111", "edge111", "firefox111", "safari16.4"],
      target: ["chrome111", "edge111", "firefox111", "safari16.4"],
    },
    worker: { format: "es" },
  },
});
