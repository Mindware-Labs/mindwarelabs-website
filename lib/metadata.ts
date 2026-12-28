import type { Lang } from "./detect-lang";

const LOCALES: Record<Lang, string> = { en: "en_US", es: "es_419" };

/* Idioma de la tarjeta y el otro en el que existe la misma página. */
export function socialLocale(lang: Lang) {
  return { locale: LOCALES[lang], alternateLocale: [LOCALES[lang === "es" ? "en" : "es"]] };
}
