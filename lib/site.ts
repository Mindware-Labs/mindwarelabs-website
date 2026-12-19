import type { Translations } from "@/lib/translations";

/* Correo corporativo usado en metadatos estructurados (app/layout.tsx). La
   experiencia definitiva de contacto de la portada se implementará en una
   iteración posterior. */
export const CONTACT_EMAIL = "labsmindware@gmail.com";

/* Secciones de la portada que ya existen y que la cabecera puede enlazar, en
   orden. Cada una debe tener en la página un elemento con ese `id`. Mientras
   la lista esté vacía, la cabecera no muestra navegación ni menú móvil: solo
   el logo y el idioma. */
export type NavSection = keyof Translations["nav"]["sections"];

export const NAV_SECTIONS: readonly NavSection[] = [];
