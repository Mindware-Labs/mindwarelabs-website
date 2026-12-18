import { NextResponse, type NextRequest } from "next/server";
import { isLang, LANG_HEADER, LANG_PARAM } from "@/lib/detect-lang";

/* Idioma por la URL, provisional (HERO.md › 5.1). Un layout no recibe los
   parámetros de la URL, así que aquí se lee `?lang` y se pasa al layout como
   cabecera de la petición; app/layout.tsx la resuelve con la precedencia URL →
   cookie → Accept-Language y pinta ya el idioma correcto en el HTML inicial.

   - La cabecera interna se borra siempre de la petición entrante: solo la pone
     este proxy, nunca el cliente.
   - Un valor que no sea `en` ni `es` se ignora.
   - No escribe la cookie: un enlace con `?lang` decide solo esa carga y no
     cambia la preferencia de nadie.
   - No redirige ni reescribe. Cuando llegue el selector de la app final, este
     archivo se retira. */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete(LANG_HEADER);

  const lang = request.nextUrl.searchParams.get(LANG_PARAM);
  if (isLang(lang)) headers.set(LANG_HEADER, lang);

  return NextResponse.next({ request: { headers } });
}

/* Dos entradas, las dos literales (Next analiza el matcher en el build e
   ignora variables):
   1. Las páginas. Fuera quedan los estáticos de Next (_next/static,
      _next/image), cualquier ruta con extensión (imágenes, favicon, media,
      manifest, robots.txt, sitemap.xml), la imagen de Open Graph (ruta de
      metadatos sin extensión) y el POST de desarrollo /dev/hero-render/save:
      cuando el proxy casa, Next copia el cuerpo de la petición con un tope de
      10 MB y lo truncaría.
   2. Cualquier ruta que llegue con la cabecera interna, para borrarla también
      donde la entrada 1 no llega (por ejemplo, el 404 de una ruta con punto).
      La clave tiene que coincidir con LANG_HEADER. */
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|opengraph-image|dev/hero-render/save|.*\\..*).*)",
    { source: "/:path*", has: [{ type: "header", key: "x-mwl-lang" }] },
  ],
};
