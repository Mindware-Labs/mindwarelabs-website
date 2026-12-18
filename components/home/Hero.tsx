"use client";

import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
import { mailtoHref } from "@/lib/site";
import { cn } from "@/lib/utils";
import styles from "./hero.module.css";

/* La imagen es el hero: un objeto de ingeniería, cinco placas de un mismo
   sistema en despiece vertical (HERO.md › 4). Se renderiza fuera del repo
   (Blender, Cycles) con el fondo de la sección (`muted`, #F5F4F7) y el fundido
   inferior ya horneados, así que no tiene bordes visibles y puede quedarse
   anclada abajo a cualquier tamaño. Dos encuadres con el mismo objeto: ancho
   (1.6:1) desde lg, con el objeto centrado y estrecho para que titular y botón
   caigan sobre fondo limpio a los lados, y vertical (4:5) por debajo, encima
   del texto. Se sirven tal cual (AVIF con WebP de respaldo) para no tocar el
   color del fondo.

   Desde lg la imagen ocupa todo el alto de la sección y su ancho sale de la
   proporción, así que a 1024 px puede ser más ancha que la ventana. El
   <picture> recorta ese desborde: el recorte vive en la capa de la imagen y no
   en la sección, así que nunca corta el contorno de foco del botón.

   Los valores que se afinan con la imagen definitiva (columna del titular,
   anclaje horizontal y topes de la imagen) están juntos en hero.module.css. */
const ART = {
  wide: { avif: "/media/hero/hero-wide.avif", webp: "/media/hero/hero-wide.webp", width: 2400, height: 1500 },
  tall: { avif: "/media/hero/hero-tall.avif", webp: "/media/hero/hero-tall.webp", width: 900, height: 1125 },
} as const;
const WIDE = "(min-width: 1024px)";

export function Hero() {
  const { t } = useLang();
  const hero = t.hero;

  return (
    <section
      aria-labelledby="hero-title"
      className={cn(
        styles.hero,
        /* Por debajo de lg la sección llega como mínimo al borde inferior de
           la ventana (la cabecera mide h-18, 4.5rem): sin franja blanca debajo. */
        "relative isolate min-h-[calc(100svh-4.5rem)] bg-muted pb-12",
        "lg:h-[calc(100svh-4.5rem)] lg:min-h-[36rem] lg:pb-0",
      )}
    >
      <picture className="block lg:absolute lg:inset-0 lg:overflow-hidden">
        <source media={WIDE} type="image/avif" srcSet={ART.wide.avif} width={ART.wide.width} height={ART.wide.height} />
        <source media={WIDE} type="image/webp" srcSet={ART.wide.webp} width={ART.wide.width} height={ART.wide.height} />
        <source type="image/avif" srcSet={ART.tall.avif} width={ART.tall.width} height={ART.tall.height} />
        {/* Decorativa: el mensaje está en el titular. */}
        <img
          src={ART.tall.webp}
          width={ART.tall.width}
          height={ART.tall.height}
          alt=""
          fetchPriority="high"
          decoding="async"
          className={cn(
            styles.art,
            "mx-auto block h-auto w-full max-w-(--hero-art-tall-max-w)",
            "lg:absolute lg:bottom-0 lg:left-(--hero-art-x) lg:h-full lg:max-h-(--hero-art-max-h) lg:w-auto lg:max-w-none lg:-translate-x-1/2",
          )}
        />
      </picture>

      {/* Un solo eje a media altura de la pantalla (el relleno inferior
          compensa la cabecera): el titular a la izquierda, en una columna
          estrecha, y la frase y el botón a la derecha; el objeto queda entre
          los dos. Por debajo de lg, todo en una columna bajo la imagen. */}
      <div
        className={cn(
          styles.copy,
          "relative z-10 px-gutter pt-4",
          "lg:pointer-events-none lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-between lg:gap-grid lg:pt-0 lg:pb-18",
        )}
      >
        {/* La columna estrecha la fija el tope de ancho; `min-w-min` deja que
            la caja crezca hasta la palabra más larga si una no cabe (solo pasa
            con textos más largos que el real), en vez de que el texto se salga
            de la caja. */}
        <h1 id="hero-title" className="text-display lg:pointer-events-auto lg:max-w-(--hero-title-width) lg:min-w-min">
          <span className="block text-foreground">{hero.headline}</span>{" "}
          <span className="block text-muted-foreground">{hero.headlineRest}</span>
        </h1>
        <div className="mt-8 flex flex-col items-start gap-4 lg:pointer-events-auto lg:mt-0 lg:max-w-(--hero-aside-width) lg:items-end lg:text-right">
          <p className="text-body text-foreground">{hero.founder}</p>
          {/* La única acción de la vista, en el morado sólido: la acción de
              conversión va en `secondary` (HERO.md › 6.1). A todo el ancho por
              debajo de sm. Desde lg la etiqueta puede partir línea si no cabe
              en el bloque (solo con textos más largos que el real): el alto
              pasa a mínimo, con los mismos 52 px del tamaño lg en una línea. */}
          <Button
            asChild
            variant="secondary"
            size="lg"
            className="max-sm:w-full lg:h-auto lg:min-h-13 lg:py-3 lg:text-center lg:text-balance lg:whitespace-normal"
          >
            <a href={mailtoHref(t.contact.mailSubject)}>{hero.cta}</a>
          </Button>
        </div>
      </div>
    </section>
  );
}
