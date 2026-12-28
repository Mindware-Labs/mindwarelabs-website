import { next, rewrite } from "@vercel/functions";
import { comesFromOutside, negotiate, VARY } from "./server/negotiate.ts";

/* Lo que en un equipo propio hace `server/site.ts`, aquí para Vercel: elige la página
   compilada de cada dirección con las mismas reglas. Los archivos, que llevan punto,
   no pasan por aquí, y las páginas se piden por su archivo para no volver a entrar. */
export const config = { matcher: ["/((?!api/|_astro/|_vercel/|.*\\.).*)"], runtime: "nodejs" };

/* Ver `server/site.ts`. */
const ASK = "private, no-cache";

export default async function middleware(request: Request) {
  const url = new URL(request.url);
  const answer = negotiate(url, request.headers.get("accept-language") ?? undefined);
  if (answer.kind === "redirect") return new Response(null, { status: 308, headers: { Location: answer.location } });

  const headers = { "Cache-Control": ASK, Vary: VARY, "Content-Language": answer.lang };
  if (answer.kind === "page") {
    const outside = comesFromOutside(Object.fromEntries(request.headers));
    return rewrite(new URL(`${outside ? "/fuera" : ""}${answer.path}index.html`, url), { headers });
  }
  /* En una vista previa protegida no se puede leer: responde la 404 común. */
  const page = await fetch(new URL(`/${answer.lang}/404/index.html`, url)).catch(() => null);
  if (!page?.ok) return next();
  return new Response(await page.text(), { status: 404, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}
