import type { MetadataRoute } from "next";
import { projectRoutes } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    ...projectRoutes.map(({ slug }) => ({ url: `${SITE_URL}/proyectos/${slug}` })),
  ];
}
