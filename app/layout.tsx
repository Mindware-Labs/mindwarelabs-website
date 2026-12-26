import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import geistText from "./fonts/geist-latin-text.woff2?url";
import geist from "./fonts/geist.module.css";
import { EarlyFont } from "@/components/EarlyFont";
import { PageTransitions } from "@/components/home/projects/transitions/PageTransitions";
import { siteMetadata } from "@/lib/metadata";
import { requestLang } from "@/lib/request-lang";
import { structuredData } from "@/lib/structured-data";
import { messages } from "@/lib/translations";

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
    <html lang={lang} className={`${geist.variable} h-full antialiased`}>
      <head>
        <EarlyFont href={geistText} />
        <PageTransitions />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(messages[lang].meta.description) }} />
        {children}
      </body>
    </html>
  );
}
