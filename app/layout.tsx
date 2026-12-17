import type { Metadata, Viewport } from "next";
import { Inter, Schibsted_Grotesk } from "next/font/google";
import { cookies, headers } from "next/headers";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { LANG_COOKIE, resolveLang } from "@/lib/detect-lang";

/* Tipografías del sistema (ver DESIGN.md › Typography). Ambas variables, con
   latin-ext para el español. Inter carga además el eje óptico (opsz): ajusta el
   dibujo al tamaño, más compacto en grande y más abierto en pequeño. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

/* Respaldo propio (globals.css): el automático parte de Arial normal con
   negrita sintética y queda un 5 % más estrecho que los titulares (600–650), así
   que las palabras saltaban al llegar la fuente en conexiones lentas. */
const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin", "latin-ext"],
  adjustFontFallback: false,
  /* Con comillas simples: next/font lo inserta tal cual en una cadena JS. */
  fallback: ["'Schibsted Grotesk Fallback'"],
});

const SITE_URL = "https://mindwarelabs.net";
const SITE_NAME = "Mindware Labs";
const SITE_DESCRIPTION =
  "Mindware Labs is a custom software studio based in Latin America. We design and build custom web applications, internal systems, and integrations — engineered to fit your exact workflows, team, and growth stage.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mindware Labs — Custom Software Development",
    template: "%s | Mindware Labs",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Mindware Labs",
    "MindwareLabs",
    "mindwarelabs",
    "custom software development",
    "software studio",
    "web application development",
    "internal systems",
    "software integrations",
    "desarrollo de software a medida",
    "aplicaciones web",
    "estudio de software",
    "software para empresas",
    "Latin America software development",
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
    title: "Mindware Labs — Custom Software Development",
    description: SITE_DESCRIPTION,
    locale: "en_US",
    alternateLocale: ["es_ES"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mindware Labs — Custom Software Development",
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

/* La barra del navegador toma el color de lo que hay arriba de la página: la
   cabecera, sobre `background`. No hay modo oscuro global, así que basta uno. */
export const viewport: Viewport = {
  themeColor: "white",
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
        "Custom software development",
        "Web application development",
        "Internal business systems",
        "Software integrations",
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
  /* El idioma sale de la cookie de preferencia y, si no hay, del navegador.
     Resolverlo en el servidor evita el parpadeo de ver inglés y que salte a
     español tras hidratar. */
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const lang = resolveLang(
    cookieStore.get(LANG_COOKIE)?.value,
    headerStore.get("accept-language"),
  );

  return (
    <html
      lang={lang}
      className={`${inter.variable} ${schibsted.variable} h-full antialiased`}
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
