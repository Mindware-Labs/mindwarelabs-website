import type { MetadataRoute } from "next";
import { languageUrls } from "@/lib/metadata";
import { projectRoutes } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

type Entry = Omit<MetadataRoute.Sitemap[number], "url">;

/* Una entrada por idioma, y cada una señala a la otra. */
function both(path: string, entry: Entry) {
  const { languages } = languageUrls(path, "en");
  const absolute = Object.fromEntries(Object.entries(languages).map(([lang, url]) => [lang, SITE_URL + url]));
  return [languages.en, languages.es].map((url) => ({ url: SITE_URL + url, ...entry, alternates: { languages: absolute } }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...both("/", { lastModified: new Date(), changeFrequency: "monthly", priority: 1 }),
    ...projectRoutes.flatMap(({ slug }) => both(`/proyectos/${slug}`, { changeFrequency: "yearly", priority: 0.6 })),
    ...both("/privacy", { changeFrequency: "yearly", priority: 0.2 }),
  ];
}
