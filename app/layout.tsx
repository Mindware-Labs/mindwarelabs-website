import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { Lang } from "@/lib/detect-lang";
import "./globals.css";
import { requestLang } from "@/lib/request-lang";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";
import { messages } from "@/lib/translations";

/* El archivo latino variable cubre los dos idiomas de la web. */
const geist = localFont({
  src: "./fonts/geist-latin.woff2",
  variable: "--font-geist",
  weight: "100 900",
});

const OG_LOCALE: Record<Lang, string> = { en: "en_US", es: "es_419" };

/* El salto de ancla nativo puede llegar después de medir la captura. Para el
   regreso explícito, colocar el muro antes de la primera pintura. Atrás y
   Adelante conservan la restauración de desplazamiento del navegador. */
const projectTransition = `
  addEventListener("pagereveal", (event) => {
    const transition = event.viewTransition;
    if (!transition) return;
    const activation = window.navigation?.activation;
    if (location.hash === "#projects" && activation?.navigationType !== "traverse") {
      document.getElementById("projects")?.scrollIntoView({ behavior: "instant" });
    }

    const from = activation?.from?.url || document.referrer;
    if (!from || !transition.types || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const previous = new URL(from);
    if (previous.origin !== location.origin) return;
    if (previous.pathname === "/" && document.querySelector("[data-shot]")) {
      transition.types.add("project-open");
      return;
    }
    if (location.hash === "#projects" && document.querySelector("[data-note][data-active] [data-open]")?.pathname === previous.pathname) {
      transition.types.add("project-return");
      return;
    }

    // El artículo de origen ahora es el vecino en sentido contrario.
    const links = document.querySelectorAll("[data-project-header] nav a");
    for (const link of links) {
      if (link.pathname !== previous.pathname) continue;
      transition.types.add("project-change");
      if (link.rel === "next") transition.types.add("project-previous");

      // Mantener la captura anterior mientras se prepara la nueva, con
      // un límite para que una imagen lenta nunca bloquee la navegación.
      const image = document.querySelector("[data-shot] img");
      if (image && !image.complete) {
        transition.types.add("project-wait");
        const resume = () => {
          clearTimeout(timeout);
          transition.types.delete("project-wait");
        };
        const timeout = setTimeout(resume, 450);
        image.decode().then(resume, resume);
      }
      break;
    }
  });
  addEventListener("pageswap", (event) => {
    if (!event.viewTransition) return;
    const shot = document.querySelector("[data-shot], [data-panel][data-active]");
    if (!shot) return;
    const rect = shot.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight && Math.abs(rect.left + rect.width / 2 - document.documentElement.clientWidth / 2) < 4) return;
    shot.style.viewTransitionName = "none";
    event.viewTransition.finished.finally(() => { shot.style.viewTransitionName = ""; });
  });
`;
// En una vista previa, la tarjeta debe existir antes de publicar en el dominio de la marca.
const SOCIAL_URL = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : SITE_URL;

/* Título y descripción en el idioma de la página, para que la pestaña, los
   lectores de pantalla y los enlaces compartidos no mezclen idiomas. La
   canónica sigue siendo `/`: publicar `?lang` como URL indexable (con
   hreflang) es una decisión de producto pendiente. */
export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLang();
  const { title, description, socialAlt } = messages[lang].meta;
  const image = {
    url: new URL("/media/hero/mindware-labs-social.jpg", SOCIAL_URL),
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: socialAlt,
  };
  const other: Lang = lang === "es" ? "en" : "es";
  return {
    ...BASE_METADATA,
    title: { default: title, template: "%s | Mindware Labs" },
    description,
    openGraph: {
      ...BASE_METADATA.openGraph,
      title,
      description,
      locale: OG_LOCALE[lang],
      alternateLocale: [OG_LOCALE[other]],
      images: [image],
    },
    twitter: { ...BASE_METADATA.twitter, title, description, images: [image] },
  };
}

const BASE_METADATA = {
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
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SOCIAL_URL,
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
  },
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

/* Coincide con el fondo de la cabecera de portada en .home-hero. */
export const viewport: Viewport = {
  themeColor: "#ffffff",
};

function structuredData(description: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: "MindwareLabs",
        url: SITE_URL,
        logo: `${SITE_URL}/images/logos/logo_white_background.jpg`,
        email: CONTACT_EMAIL,
        description,
        areaServed: "Worldwide",
        knowsAbout: [
          "Software engineering",
          "Web and mobile product development",
          "API and systems integration",
          "Workflow automation",
          "Cloud and platform engineering",
          "AI and data engineering",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: ["en", "es"],
      },
    ],
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  /* Resolver el idioma en el servidor deja `<html lang>` y el texto
     correctos en el HTML inicial, sin parpadeo de un idioma a otro tras
     hidratar (requestLang explica la precedencia). */
  const lang = await requestLang();

  return (
    <html
      lang={lang}
      className={`${geist.variable} h-full antialiased`}
    >
      <head>
        <style>{`@view-transition { navigation: auto; }`}</style>
        <script dangerouslySetInnerHTML={{ __html: projectTransition }} />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          prefetch: [{ where: { selector_matches: "a[data-open], a[data-return], a[rel=next], a[rel=prev]" }, eagerness: "moderate" }],
        }) }} />
      </head>
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(messages[lang].meta.description)) }}
        />
        {children}
      </body>
    </html>
  );
}
