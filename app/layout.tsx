import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Space_Mono } from "next/font/google";
import { cookies, headers } from "next/headers";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { LANG_COOKIE, LANG_HEADER, resolveLang } from "@/lib/detect-lang";

/* Tipografías del sistema (ver DESIGN.md › Typography). next/font las
   autoaloja en el build (ninguna petición a Google en producción) y genera un
   respaldo con las métricas ajustadas para que el texto no salte al llegar.
   Space Grotesk, variable (300–700) con latin-ext para el español: titulares,
   texto, botones y navegación. */
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin", "latin-ext"],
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
const SITE_TITLE = "Mindware Labs — Software Engineering Studio";
const SITE_DESCRIPTION =
  "Mindware Labs is a software engineering studio based in Latin America. We engineer software end to end: web and mobile products, API and systems integrations, workflow automation, cloud platforms, and AI and data solutions. From the first call, you talk to a founder.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Mindware Labs",
  },
  description: SITE_DESCRIPTION,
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
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
    alternateLocale: ["es_ES"],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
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
};

/* El color de la barra del navegador es el de la cabecera y el hero (`muted`,
   ink-50). Es un valor de metadatos, no puede leer el token. */
export const viewport: Viewport = {
  themeColor: "#F5F4F7",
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
      email: "labsmindware@gmail.com",
      description: SITE_DESCRIPTION,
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
  /* Precedencia: la URL (`?lang`, que proxy.ts pasa en una cabecera interna;
     provisional, HERO.md › 5.1), la cookie de preferencia y, si no hay, el
     idioma del navegador. Resolverlo en el servidor deja `<html lang>` y el
     texto correctos en el HTML inicial, sin parpadeo de un idioma a otro tras
     hidratar. */
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const lang = resolveLang({
    url: headerStore.get(LANG_HEADER),
    cookie: cookieStore.get(LANG_COOKIE)?.value,
    acceptLanguage: headerStore.get("accept-language"),
  });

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
