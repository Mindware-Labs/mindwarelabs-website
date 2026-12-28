import { type Lang, LANG_PARAM, resolveLang } from "../src/lib/detect-lang.ts";
import { projectRoutes } from "../src/lib/projects/routes.ts";

/* Las direcciones públicas no llevan el idioma en la ruta: `/` y `/proyectos/fdi`,
   con `?lang` y `?project` opcionales. Cada variante está compilada en su propia
   página y aquí se decide cuál corresponde. Lo usan el servidor de desarrollo y el
   de producción. Un CDN tiene que repetir estas mismas reglas: ver README.md. */

const slugs: readonly string[] = projectRoutes.map(({ slug }) => slug);

export type Answer =
  | { kind: "page"; lang: Lang; path: string }
  | { kind: "redirect"; location: string }
  | { kind: "missing"; lang: Lang };

export function negotiate({ pathname, search, searchParams }: URL, acceptLanguage?: string): Answer {
  const lang = resolveLang({ url: searchParams.get(LANG_PARAM), acceptLanguage });
  if (pathname === "/") {
    /* Repetido, `project` no elige ninguno. */
    const [project, ...others] = searchParams.getAll("project");
    const chosen = !others.length && slugs.includes(project);
    return { kind: "page", lang, path: chosen ? `/${lang}/muro/${project}/` : `/${lang}/` };
  }
  /* Sin ruta de otro dominio: `//sitio` no puede salir de aquí. */
  if (pathname.endsWith("/")) return { kind: "redirect", location: `/${pathname.replace(/^\/+|\/+$/g, "")}${search}` };
  const [, slug] = pathname.match(/^\/proyectos\/([^/]+)$/) ?? [];
  if (slugs.includes(slug)) return { kind: "page", lang, path: `/${lang}/proyectos/${slug}/` };
  return { kind: "missing", lang };
}

type Headers = Record<string, string | string[] | undefined>;

/* Solo se adelantan las fuentes a quien llega de fuera.

   Al pasar de una página a otra del sitio ya están descargadas, y adelantarlas
   traba el desplazamiento: 1,5 s después de abrir un documento con fuentes
   adelantadas, Chrome da por terminada su espera y, si se llegó con una
   transición, retiene la página 500 ms y descarta la rueda.

   Al señalar un enlace, el navegador pide la página por anticipado sin decir que
   viene del sitio: esa petición se reconoce por `Sec-Purpose`. */
export const comesFromOutside = (headers: Headers) =>
  headers["sec-fetch-site"] !== "same-origin" && !String(headers["sec-purpose"] ?? "").startsWith("prefetch");

/* De qué cabeceras depende la respuesta de una página. */
export const VARY = "Accept-Language, Accept-Encoding, Sec-Fetch-Site, Sec-Purpose";
