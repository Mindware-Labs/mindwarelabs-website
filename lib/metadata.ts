import type { Lang } from "./detect-lang";

const LOCALES: Record<Lang, string> = { en: "en_US", es: "es_419" };

/* Cada idioma tiene su dirección: el inglés, la limpia, que es la que ve un
   buscador sin idioma; el español, con `?lang=es`. */
export function languageUrls(path: string, lang: Lang) {
  const es = `${path}?lang=es`;
  return { canonical: lang === "es" ? es : path, languages: { en: path, es, "x-default": path } };
}

/* Idioma de la tarjeta y el otro en el que existe la misma página. */
export function socialLocale(lang: Lang) {
  return { locale: LOCALES[lang], alternateLocale: [LOCALES[lang === "es" ? "en" : "es"]] };
}
