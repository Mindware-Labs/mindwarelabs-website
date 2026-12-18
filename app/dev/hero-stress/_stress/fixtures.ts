import { en, es, type Translations } from "@/lib/translations";

/* El peor caso realista para la cabecera y el hero. No son textos inventados:
   son los más largos que este mismo sitio ha usado (el titular del diseño
   anterior, los botones de la sección de llamada y sus subtítulos), pasados a
   mayúsculas de frase. Si alguien alarga el copy, esto ya lo ha probado. */
export const worst: Record<"en" | "es", Translations> = {
  en: {
    ...en,
    nav: { ...en.nav, cta: en.cta.cta },
    hero: {
      ...en.hero,
      headline: "Software built around your business,",
      headlineRest: "not off-the-shelf compromises.",
      founder: "From the first call, you talk to a founder",
      lead: `${en.services.sub} ${en.cta.body}`,
      cta: en.cta.cta,
    },
  },
  es: {
    ...es,
    nav: { ...es.nav, cta: es.cta.cta },
    hero: {
      ...es.hero,
      headline: "Software diseñado para tu negocio,",
      headlineRest: "sin soluciones genéricas.",
      founder: "Desde la primera llamada hablas con un fundador",
      lead: `${es.services.sub} ${es.cta.body}`,
      cta: es.cta.cta,
    },
  },
};

export const demo: Record<"en" | "es", Translations> = { en, es };
