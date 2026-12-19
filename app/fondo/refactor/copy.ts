import type { Lang } from "@/lib/detect-lang";

/* Texto del hero de la rama `refactor`, tal como estaba allí. Vive aquí y no en
   lib/translations.ts a propósito: es una referencia de comparación solo para
   /fondo (en desarrollo) y conserva el posicionamiento anterior ("software a la
   medida"), que PRODUCT.md ya retiró. No usarlo fuera de este banco. */
export const REFACTOR_HERO_COPY: Record<
  Lang,
  {
    line1: string;
    line2: string;
    line3: string;
    line4: string;
    sub: string;
    ctaPrimary: string;
    ctaSecondary: string;
  }
> = {
  en: {
    line1: "Software Built Around",
    line2: "Your Business.",
    line3: "Not Off-the-Shelf",
    line4: "Compromises.",
    sub: "We design and build custom web applications, internal tools, and integrations — engineered from scratch to fit your exact workflows, team, and growth stage.",
    ctaPrimary: "Book a Discovery Call",
    ctaSecondary: "See What We Build",
  },
  es: {
    line1: "Software Diseñado para",
    line2: "Tu Negocio.",
    line3: "Sin Soluciones",
    line4: "Genéricas.",
    sub: "Diseñamos y desarrollamos aplicaciones web, herramientas internas e integraciones — construidas desde cero para adaptarse exactamente a tus flujos de trabajo, equipo y etapa de crecimiento.",
    ctaPrimary: "Agendar una Llamada",
    ctaSecondary: "Ver qué construimos",
  },
};
