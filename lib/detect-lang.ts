export type Lang = "en" | "es";

const SUPPORTED: readonly Lang[] = ["en", "es"];
const FALLBACK: Lang = "en";

/* Cookie donde se guarda la elección manual de idioma. La escribe `setLang`
   (components/LangProvider.tsx) cuando alguien usa el selector ES / EN de la
   cabecera. */
export const LANG_COOKIE = "mwl-lang";
export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/* Idioma por la URL, para pruebas: `?lang=es` o `?lang=en`.
   El layout no recibe los parámetros de la URL, así que proxy.ts lee el
   parámetro y lo pasa en esta cabecera interna de petición. El proxy la borra
   siempre de la petición entrante antes de ponerla, para que un cliente no
   pueda inyectarla. El parámetro nunca escribe la cookie: decide solo esa
   carga. Al elegir idioma a mano, `setLang` lo quita de la dirección para que
   no revierta la elección al recargar. */
export const LANG_PARAM = "lang";
export const LANG_HEADER = "x-mwl-lang";

export function isLang(value: string | null | undefined): value is Lang {
  return value === "en" || value === "es";
}

/* Precedencia: la URL, después la preferencia guardada y, si no hay, el idioma
   del navegador. Un valor no válido o ausente se ignora y decide el siguiente.
   La cookie manda sobre el navegador: si alguien eligió ES a mano, no queremos
   devolverlo a EN en la siguiente visita. */
export function resolveLang({
  url,
  cookie,
  acceptLanguage,
}: {
  url?: string | null;
  cookie?: string | null;
  acceptLanguage?: string | null;
}): Lang {
  if (isLang(url)) return url;
  if (isLang(cookie)) return cookie;
  return detectLang(acceptLanguage);
}

/* Elige el primer idioma soportado del header Accept-Language respetando los
   factores de calidad (ej. "es-419,es;q=0.9,en;q=0.7"). Solo se compara la
   subetiqueta base, así que es-MX, es-ES y es-419 caen todos en "es". */
export function detectLang(acceptLanguage: string | null | undefined): Lang {
  if (!acceptLanguage) return FALLBACK;

  const ranked = acceptLanguage
    .split(",")
    .map((entry) => {
      const [tag, ...params] = entry.trim().split(";");
      const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const quality = qParam ? Number.parseFloat(qParam.slice(2)) : 1;

      return {
        base: tag.trim().toLowerCase().split("-")[0],
        quality: Number.isNaN(quality) ? 0 : quality,
      };
    })
    .filter((entry) => entry.quality > 0)
    .sort((a, b) => b.quality - a.quality);

  const match = ranked.find((entry) => SUPPORTED.includes(entry.base as Lang));
  return (match?.base as Lang | undefined) ?? FALLBACK;
}
