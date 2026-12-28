import type { Messages } from "@/lib/translations";

export type SectionLink = { href: string; name: string };

/* Las secciones de la portada, en orden, para el menú y el pie. Desde otra página
   hace falta la dirección de la portada en `home`. */
export const sectionLinks = (names: Messages["footer"], home = ""): SectionLink[] => [
  { href: home || "#top", name: names.home },
  { href: `${home}#projects`, name: names.projects },
  { href: `${home}#faq`, name: names.faq },
  { href: `${home}#contact`, name: names.contact },
];
