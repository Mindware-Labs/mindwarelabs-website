import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";
import { PageTransitions } from "@/components/home/projects/transitions/PageTransitions";
import { siteMetadata } from "@/lib/metadata";
import { requestLang } from "@/lib/request-lang";
import { structuredData } from "@/lib/structured-data";
import { messages } from "@/lib/translations";

/* Lo que se escribe en español y en inglés. El resto de letras latinas va en un
   segundo archivo, que solo se pide si alguna aparece: por ejemplo, en un nombre
   del formulario. Los reparte `scripts/fonts/split.py`. */
const geist = localFont({
  src: "./fonts/geist-latin-text.woff2",
  variable: "--font-geist",
  weight: "100 900",
});

const geistMore = localFont({
  src: "./fonts/geist-latin-more.woff2",
  variable: "--font-geist-more",
  weight: "100 900",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+A2-A8, U+AC-B6, U+B8-B9, U+BC-BE, U+C0, U+C2-C8, U+CA-CC, U+CE-D0, U+D2, U+D4-D6, U+D8-D9, U+DB, U+DD-E0, U+E2-E8, U+EA-EC, U+EE-F0, U+F2, U+F4-F9, U+FB, U+FD-FF, U+102, U+131, U+152-153, U+2BC, U+2C6, U+2DA, U+2DC, U+300, U+304, U+309, U+323, U+201A, U+201E, U+2032-2033, U+2039-203A, U+2044, U+20AC, U+2122, U+2215" }],
});

export async function generateMetadata(): Promise<Metadata> {
  return siteMetadata(await requestLang());
}

/* Coincide con el fondo de la cabecera de portada en .home-hero. */
export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  /* Resolver el idioma en el servidor deja `<html lang>` y el texto
     correctos en el HTML inicial, sin parpadeo de un idioma a otro tras
     hidratar (requestLang explica la precedencia). */
  const lang = await requestLang();

  /* Las extensiones del navegador también marcan `<body>`. La propiedad
     `suppressHydrationWarning` solo calla los atributos de esa etiqueta, que
     aquí son fijos: el resto de la página sigue avisando. */
  return (
    <html lang={lang} className={`${geist.variable} ${geistMore.variable} h-full antialiased`}>
      <head>
        <PageTransitions />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(messages[lang].meta.description) }} />
        {children}
      </body>
    </html>
  );
}
