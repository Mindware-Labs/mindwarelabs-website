import type { Lang } from "@/lib/detect-lang";
import { projectHref, projectRoutes, projectsMessages } from "@/lib/projects";
import { projectIndex } from "../rotation";

export type Neighbor = { rel: "prev" | "next"; label: string; title: string; href: string };

/* El artículo anterior y el siguiente, en el orden del muro y en círculo. */
export function neighborsOf(index: number, lang: Lang): Neighbor[] {
  const { previous, next, items } = projectsMessages[lang];
  const neighbor = (rel: Neighbor["rel"], label: string, step: number) => {
    const { key, slug } = projectRoutes[projectIndex(index + step, projectRoutes.length)];
    return { rel, label, title: items[key].title, href: projectHref(slug, lang) };
  };
  return [neighbor("prev", previous, -1), neighbor("next", next, 1)];
}
