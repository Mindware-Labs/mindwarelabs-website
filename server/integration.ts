import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { compress } from "./compress.ts";
import { CONTACT_PATH } from "./contact/answer.ts";
import { contact, loadKeys } from "./contact/node.ts";
import { shrinkInline } from "./inline.ts";
import { negotiate } from "./negotiate.ts";
import { writeOutside } from "./outside.ts";

/* Las mismas direcciones públicas en desarrollo, y los archivos ya comprimidos al
   compilar. */
export function negotiation(): AstroIntegration {
  return {
    name: "mindware:negotiation",
    hooks: {
      "astro:server:setup": ({ server }) => {
        loadKeys();
        server.middlewares.use((request, response, next) => {
          const url = new URL(request.url ?? "/", "http://localhost");
          if (url.pathname === CONTACT_PATH) return void contact(request, response);
          /* Los módulos y recursos de Vite llevan extensión o `@`. */
          if (/[.@]/.test(url.pathname) || url.pathname.startsWith("/_")) return next();
          const answer = negotiate(url, request.headers["accept-language"]);
          if (answer.kind === "redirect") {
            response.writeHead(308, { Location: answer.location }).end();
            return;
          }
          if (answer.kind === "page") request.url = answer.path;
          else request.url = "/404";
          next();
        });
      },
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        await shrinkInline(root);
        /* Vercel comprime por su cuenta y elige la página en `middleware.ts`. */
        if (process.env.VERCEL) {
          logger.info(`${await writeOutside(root)} páginas preparadas para Vercel`);
          return;
        }
        const { files, before, after } = await compress(root);
        logger.info(`${files} archivos comprimidos: ${before} → ${after} KB con Brotli`);
      },
    },
  };
}
