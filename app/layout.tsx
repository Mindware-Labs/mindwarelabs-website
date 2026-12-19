import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Space_Mono } from "next/font/google";
import { cookies, headers } from "next/headers";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { LANG_COOKIE, LANG_HEADER, resolveLang, type Lang } from "@/lib/detect-lang";
import { CONTACT_EMAIL } from "@/lib/site";
import { en, es } from "@/lib/translations";

/* Tipografías del sistema (ver DESIGN.md › Typography). next/font las
   autoaloja en el build (ninguna petición a Google en producción) y genera un
   respaldo con las métricas ajustadas para que el texto no salte al llegar.
   Space Grotesk, variable (300–700): titulares, texto, botones y navegación.
   Solo se precarga `latin`, que ya cubre el español (á é í ó ú ñ ü ¿ ¡ « »);
   el resto de rangos sigue declarado con unicode-range y solo se descarga si
   aparece un carácter que lo necesite, así no compite con la losa del hero. */
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

/* Space Mono solo para datos, medidas y código. No se precarga: casi ninguna
   página la usa y en una conexión lenta competiría con la imagen del hero. */
const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin", "latin-ext"],
  weight: "400",
  preload: false,
});

const SITE_URL = "https://mindwarelabs.net";
const SITE_NAME = "Mindware Labs";
const MESSAGES: Record<Lang, typeof en> = { en, es };
const OG_LOCALE: Record<Lang, string> = { en: "en_US", es: "es_419" };

/* Precedencia: la URL (`?lang`, que proxy.ts pasa en una cabecera interna;
   para pruebas), la cookie de preferencia y, si no hay, el idioma del
   navegador. */
async function requestLang() {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  return resolveLang({
    url: headerStore.get(LANG_HEADER),
    cookie: cookieStore.get(LANG_COOKIE)?.value,
    acceptLanguage: headerStore.get("accept-language"),
  });
}

/* Título y descripción en el idioma de la página, para que la pestaña, los
   lectores de pantalla y los enlaces compartidos no mezclen idiomas. La
   canónica sigue siendo `/`: publicar `?lang` como URL indexable (con
   hreflang) es una decisión de producto pendiente. */
export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLang();
  const { title, description } = MESSAGES[lang].meta;
  const other: Lang = lang === "es" ? "en" : "es";
  return {
    ...BASE_METADATA,
    title: { default: title, template: "%s | Mindware Labs" },
    description,
    openGraph: { ...BASE_METADATA.openGraph, title, description, locale: OG_LOCALE[lang], alternateLocale: [OG_LOCALE[other]] },
    twitter: { ...BASE_METADATA.twitter, title, description },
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
    url: SITE_URL,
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

const jsonLd = {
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
      description: en.meta.description,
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
      className={`${spaceGrotesk.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LangProvider initialLang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
