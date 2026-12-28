import type { Lang } from "./detect-lang";
import { SITE_NAME, SITE_URL, SOCIAL_URL } from "./site";
import { messages } from "./translations";

const LOCALES: Record<Lang, string> = { en: "en_US", es: "es_419" };

export type SocialImage = { url: string; width: number; height: number; alt: string; type?: string };

/* Lo que cambia de una página a otra. `Head.astro` lo escribe. */
export type PageMetadata = {
  title: string;
  description: string;
  canonical: string;
  social: { type: "website" | "article"; url: string; title: string; image: SocialImage };
};

/* Idioma de la tarjeta y el otro en el que existe la misma página. */
export const socialLocale = (lang: Lang) => ({ locale: LOCALES[lang], alternate: LOCALES[lang === "es" ? "en" : "es"] });

export const KEYWORDS = [
  "Mindware Labs",
  "MindwareLabs",
  "mindwarelabs",
  "software engineering",
  "software engineering studio",
  "end-to-end software engineering",
  "product engineering",
  "web and mobile development",
  "API and systems integration",
  "cloud engineering",
  "AI and data engineering",
  "ingeniería de software",
  "estudio de ingeniería de software",
  "ingeniería de software de principio a fin",
  "desarrollo de productos web y móviles",
  "integración de sistemas",
  "software para empresas",
  "Latin America software engineering",
].join(",");

/* Título y descripción en el idioma de la página, para que la pestaña, los
   lectores de pantalla y los enlaces compartidos no mezclen idiomas. La
   canónica sigue siendo `/`: publicar `?lang` como URL indexable (con
   hreflang) es una decisión de producto pendiente. */
export function siteMetadata(lang: Lang): PageMetadata {
  const { title, description, socialAlt } = messages[lang].meta;
  return {
    title,
    description,
    canonical: SITE_URL,
    social: {
      type: "website",
      url: SOCIAL_URL,
      title,
      image: { url: `${SOCIAL_URL}/media/hero/mindware-labs-social.jpg`, width: 1200, height: 630, type: "image/jpeg", alt: socialAlt },
    },
  };
}

type ProjectPage = { slug: string; title: string; description: string; alt: string; image: { src: string; width: number; height: number } };

export function projectMetadata({ slug, title, description, alt, image: { src, width, height } }: ProjectPage): PageMetadata {
  const url = `${SITE_URL}/proyectos/${slug}`;
  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    canonical: url,
    social: { type: "article", url, title, image: { url: new URL(src, SOCIAL_URL).href, width, height, alt } },
  };
}
