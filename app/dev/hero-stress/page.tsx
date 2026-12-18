import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { LangProvider } from "@/components/LangProvider";
import { Hero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/site/SiteHeader";
import { LANG_COOKIE } from "@/lib/detect-lang";
import { demo, worst } from "./_stress/fixtures";

/* Prueba de estrés de la cabecera y el hero (skill break-ui), solo en
   desarrollo: el mismo marcado con el copy real o con el peor caso realista.
   ?data=demo | worst. El selector es parte del banco, no del diseño. */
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
  const { data } = await searchParams;
  const current = data === "worst" ? "worst" : "demo";
  const lang = (await cookies()).get(LANG_COOKIE)?.value === "es" ? "es" : "en";

  return (
    <LangProvider initialLang={lang} messages={current === "worst" ? worst : demo}>
      <SiteHeader className="bg-muted" />
      <main>
        <Hero />
      </main>
      <nav
        aria-label="Datos de prueba"
        className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-lg border border-border bg-muted p-1 font-sans text-caption"
      >
        {STATES.map((s) => (
          <a
            key={s.id}
            href={`?data=${s.id}`}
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
