import type { APIRoute } from "astro";
import { projectRoutes } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export const GET: APIRoute = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url>
<loc>${SITE_URL}</loc>
<changefreq>monthly</changefreq>
<priority>1</priority>
</url>
${projectRoutes.map(({ slug }) => `<url>\n<loc>${SITE_URL}/proyectos/${slug}</loc>\n</url>`).join("\n")}
</urlset>
`, { headers: { "Content-Type": "application/xml" } });
