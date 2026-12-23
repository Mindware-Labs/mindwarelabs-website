import type { Metadata } from "next";
import type { Lang } from "./detect-lang";
import { SITE_NAME, SITE_URL, SOCIAL_URL } from "./site";
import { messages } from "./translations";

const LOCALES: Record<Lang, string> = { en: "en_US", es: "es_419" };

/* Idioma de la tarjeta y el otro en el que existe la misma página. */
export function socialLocale(lang: Lang) {
  return { locale: LOCALES[lang], alternateLocale: [LOCALES[lang === "es" ? "en" : "es"]] };
}

const base = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  keywords: [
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
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
} satisfies Metadata;

/* Título y descripción en el idioma de la página, para que la pestaña, los
   lectores de pantalla y los enlaces compartidos no mezclen idiomas. La
   canónica sigue siendo `/`: publicar `?lang` como URL indexable (con
   hreflang) es una decisión de producto pendiente. */
export function siteMetadata(lang: Lang): Metadata {
  const { title, description, socialAlt } = messages[lang].meta;
  const image = {
    url: new URL("/media/hero/mindware-labs-social.jpg", SOCIAL_URL),
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: socialAlt,
  };
  return {
    ...base,
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    openGraph: { type: "website", url: SOCIAL_URL, siteName: SITE_NAME, title, description, ...socialLocale(lang), images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
