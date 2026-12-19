import type { Translations } from "@/lib/translations";

/* Correo corporativo usado en metadatos estructurados (app/layout.tsx). La
   experiencia definitiva de contacto de la portada se implementará en una
   iteración posterior. */
export const CONTACT_EMAIL = "labsmindware@gmail.com";

/* Secciones que enlaza la cabecera, en orden. Cada una debería tener en la
   página un elemento con ese `id`. Por ahora son opciones provisionales
   (`option1`–`option4`) sin destino real; sustituirlas por las secciones
   cuando existan. Con la lista vacía, la cabecera solo muestra el logo. */
export type NavSection = keyof Translations["nav"]["sections"];

export const NAV_SECTIONS: readonly NavSection[] = ["option1", "option2", "option3", "option4"];
