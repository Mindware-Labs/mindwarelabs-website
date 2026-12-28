export type Lang = "en" | "es";

export const LANGS: readonly Lang[] = ["en", "es"];
const FALLBACK: Lang = "en";

/* Idioma por la URL: `?lang=es` o `?lang=en`. Decide solo esa carga. */
export const LANG_PARAM = "lang";

export function isLang(value: string | null | undefined): value is Lang {
  return value === "en" || value === "es";
}

/* El idioma lo decide el navegador (Accept-Language), sin selector manual.
   Solo el parámetro `?lang` lo sustituye; un valor no válido o
   ausente se ignora. */
export function resolveLang({
  url,
  acceptLanguage,
}: {
  url?: string | null;
  acceptLanguage?: string | null;
}): Lang {
  if (isLang(url)) return url;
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

  const match = ranked.find((entry) => LANGS.includes(entry.base as Lang));
  return (match?.base as Lang | undefined) ?? FALLBACK;
}
