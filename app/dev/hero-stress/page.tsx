import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { LangProvider } from "@/components/LangProvider";
import { Hero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/site/SiteHeader";
import { LANG_COOKIE, LANG_HEADER, LANG_PARAM, resolveLang } from "@/lib/detect-lang";
import { demo, worst } from "./_stress/fixtures";

/* Prueba de estrés de la cabecera y el hero (skill break-ui), solo en
   desarrollo: el mismo marcado con el copy real o con el peor caso realista.
   ?data=demo | worst, y &lang=en | es. El selector es parte del banco, no del
   diseño. */
export const metadata: Metadata = {
  title: "Hero · prueba de estrés",
  robots: { index: false, follow: false },
};

const STATES = [
  { id: "demo", label: "Demo data" },
  { id: "worst", label: "Worst case" },
] as const;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ data?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const [{ data }, cookieStore, headerStore] = await Promise.all([searchParams, cookies(), headers()]);
  const current = data === "worst" ? "worst" : "demo";
  /* La misma regla y la misma fuente que el layout (HERO.md › 5.1): `?lang`
     llega en la cabecera que pone proxy.ts; después la cookie y, si no hay,
     Accept-Language. */
  const lang = resolveLang({
    url: headerStore.get(LANG_HEADER),
    cookie: cookieStore.get(LANG_COOKIE)?.value,
    acceptLanguage: headerStore.get("accept-language"),
  });

  return (
    <LangProvider initialLang={lang} messages={current === "worst" ? worst : demo}>
      <SiteHeader className="bg-muted" />
      <main>
        <Hero />
      </main>
      {/* Los enlaces de datos arrastran el idioma actual porque el banco ya no
          tiene botón de idioma. Es una herramienta de desarrollo, no
          navegación del sitio: la regla de no arrastrar `?lang` en enlaces
          internos (HERO.md › 5.1) es para el sitio. */}
      <nav
        aria-label="Datos de prueba"
        className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-lg border border-border bg-muted p-1 font-sans text-caption"
      >
        {STATES.map((s) => (
          <a
            key={s.id}
            href={`?data=${s.id}&${LANG_PARAM}=${lang}`}
            aria-current={s.id === current ? "page" : undefined}
            className="rounded-md px-3 py-1.5 whitespace-nowrap text-muted-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground"
          >
            {s.label}
          </a>
        ))}
      </nav>
    </LangProvider>
  );
}
