import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { HomeHero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/home/SiteHeader";
import { messages } from "@/lib/translations";
import { Harness } from "./picker/Harness";

/* Maquetas de la sección de proyectos. Superficie de trabajo: no se publica
   en el dominio y se borra al elegir una. */
export const metadata: Metadata = { title: "Maquetas de proyectos", robots: { index: false, follow: false } };

const newsreader = localFont({
  src: "../../fonts/newsreader-latin-italic.woff2",
  variable: "--font-newsreader",
  weight: "200 800",
  style: "italic",
});

export default async function Page({ searchParams }: PageProps<"/prototypes/proyectos">) {
  if (process.env.VERCEL_ENV === "production") notFound();
  const requested = Number((await searchParams).v);
  const { nav, hero } = messages.es;
  return (
    <div lang="es" className={newsreader.variable}>
      <SiteHeader nav={nav} />
      <main>
        <HomeHero hero={hero} />
        <Harness initial={requested >= 1 && requested <= 3 ? requested - 1 : 0} />
      </main>
    </div>
  );
}
