export type Lang = "en" | "es";

const SUPPORTED: readonly Lang[] = ["en", "es"];
const FALLBACK: Lang = "en";

/* Cookie donde se guarda la elección manual del toggle EN/ES. */
export const LANG_COOKIE = "mwl-lang";
export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isLang(value: string | null | undefined): value is Lang {
  return value === "en" || value === "es";
}

/* La preferencia guardada manda sobre el idioma del navegador: si alguien
   eligió ES a mano, no queremos devolverlo a EN en la siguiente visita. */
export function resolveLang(
  cookieValue: string | null | undefined,
  acceptLanguage: string | null | undefined,
): Lang {
  return isLang(cookieValue) ? cookieValue : detectLang(acceptLanguage);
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
