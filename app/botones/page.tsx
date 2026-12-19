import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HomeHero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/home/SiteHeader";
import { cn } from "@/lib/utils";
import { BrainVisual } from "../fondo/brain/BrainVisual";
import { SwitcherDock } from "../fondo/SwitcherDock";
import fondo from "../fondo/fondo.module.css";
import { CotaCta, CotaNav } from "./Cota";
import { LinternaCta, LinternaNav } from "./Linterna";
import { SinapsisCta, SinapsisNav } from "./Sinapsis";

/* Laboratorio de botones, solo en desarrollo (`next dev`): en producción
   responde 404. Monta la cabecera y el hero reales sobre Luz de marca y
   cambia solo la navegación y el CTA. Parámetros: `?o=` elige la opción
   (sin él, Linterna), `?ui=0` oculta el selector y `?lang=` fija el idioma.

   Las tres opciones comparten tamaño, etiqueta y morado de marca; difieren
   en el gesto:
   - Linterna: una luz que sigue al puntero, la misma del fondo.
   - Sinapsis: impulsos que recorren la barra y el botón, como en el cerebro.
   - Cota: marcas de especificación que encuadran lo que se señala. */
export const metadata: Metadata = {
  title: "Laboratorio de botones",
  robots: { index: false, follow: false },
};

const OPTIONS = [
  { id: "linterna", label: "Linterna", Nav: LinternaNav, Cta: LinternaCta },
  { id: "sinapsis", label: "Sinapsis", Nav: SinapsisNav, Cta: SinapsisCta },
  { id: "cota", label: "Cota", Nav: CotaNav, Cta: CotaCta },
] as const;

export default async function ButtonLabPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();

  const params = await searchParams;
  const current = OPTIONS.find((option) => option.id === params.o) ?? OPTIONS[0];
  const lang = typeof params.lang === "string" ? params.lang : undefined;
  const { Nav, Cta } = current;

  const href = (id: string) => {
    const query = new URLSearchParams({ o: id });
    if (lang) query.set("lang", lang);
    return `/botones?${query.toString()}`;
  };

  return (
    <>
      <SiteHeader navigation={<Nav key={current.id} />} />
      <main>
        <HomeHero
          className={cn(fondo.variant, fondo.luz)}
          backdrop={
            <div aria-hidden="true" className={fondo.luzScene}>
              <div className={fondo.luzField}>
                <div className={fondo.luzAccent} />
                <div className={fondo.luzBeam} />
              </div>
            </div>
          }
          visual={<BrainVisual />}
          action={<Cta key={current.id} />}
        />
      </main>

      {params.ui !== "0" && (
        <SwitcherDock label="Opciones de botones">
          {OPTIONS.map((option) => (
            <Link
              key={option.id}
              href={href(option.id)}
              aria-current={option.id === current.id ? "page" : undefined}
              scroll={false}
            >
              {option.label}
            </Link>
          ))}
        </SwitcherDock>
      )}
    </>
  );
}
