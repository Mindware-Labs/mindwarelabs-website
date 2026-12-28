import type { Lang } from "../detect-lang";

/* Orden del muro: primero los sistemas, que es lo que más se vende. Sin dirección, el proyecto es un sistema interno. */
export const projectRoutes = [
  { key: "operations", slug: "llamadas-y-tickets", url: undefined },
  { key: "requests", slug: "solicitudes-y-reclamos", url: undefined },
  { key: "centerQuest", slug: "center-quest", url: "https://www.cquest.do/" },
  { key: "manosQueAyudan", slug: "manos-que-ayudan", url: "https://fundacionmanosqueayudan.org/" },
  { key: "fdi", slug: "fdi", url: "https://www.fdi.com.do/" },
] as const;

export type ProjectKey = typeof projectRoutes[number]["key"];

export function projectHref(slug: string, lang: Lang) {
  return `/proyectos/${slug}?lang=${lang}`;
}

/* Vuelve al muro con ese proyecto delante. */
export function wallHref(slug: string, lang: Lang) {
  return `/?lang=${lang}&project=${slug}#projects`;
}
