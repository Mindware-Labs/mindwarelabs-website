import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Vista privada del sitio completo mientras la home está en construcción
      disallow: "/preview",
    },
    sitemap: "https://mindwarelabs.net/sitemap.xml",
  };
}
