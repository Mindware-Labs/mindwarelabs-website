"use client";

import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
import { mailtoHref } from "@/lib/site";
import { cn } from "@/lib/utils";
import styles from "./hero.module.css";

/* La imagen es el hero. Se renderiza fuera del repo (Blender, Cycles) con el
   fondo de la sección (`muted`, #F5F4F7) y el fundido inferior ya horneados, así
   que sus bordes no se ven y puede quedarse anclada abajo a cualquier tamaño sin
   recortar las piezas. Dos encuadres: ancho desde lg y vertical en móvil. Se
   sirven tal cual (AVIF con WebP de respaldo) para no tocar el color del fondo.
   El encuadre ancho (1.6:1) deja el objeto en la franja central (del 25 al 80%
   del ancho), así que titular y botón caen sobre fondo limpio. Entre lg y xl la
   imagen baja a 44vw y se corre un poco a la derecha: a 1024 px el titular en
   español llega a ~305 px y el botón empieza en ~779, y el objeto queda a la
   misma distancia de los dos sin tocar la cara lateral en sombra. */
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
      className="relative isolate bg-muted pb-12 lg:h-[calc(100svh-4.5rem)] lg:min-h-[36rem] lg:pb-0"
    >
      <picture>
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
            "mx-auto block h-auto w-full max-w-[44.8svh]",
            "lg:absolute lg:bottom-0 lg:left-[51.5%] lg:h-[min(100%,44vw)] lg:w-auto lg:max-w-none lg:-translate-x-1/2 xl:left-1/2 xl:h-[min(100%,60vw)]",
          )}
        />
      </picture>

      {/* Un solo eje a media altura de la pantalla (el relleno inferior
          compensa la cabecera): titular a la izquierda, la frase y el botón a la
          derecha, apilados para no pisar las piezas en portátiles. En móvil,
          todo debajo de la imagen. */}
      <div
        className={cn(
          styles.copy,
          "relative z-10 px-gutter pt-4",
          "lg:pointer-events-none lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-between lg:gap-grid lg:pt-0 lg:pb-18",
        )}
      >
        <h1 id="hero-title" className="text-display lg:pointer-events-auto">
          <span className="block text-foreground">{hero.headline}</span>{" "}
          <span className="block text-muted-foreground">{hero.headlineRest}</span>
        </h1>
        <div className="mt-8 flex flex-col items-start gap-4 lg:pointer-events-auto lg:mt-0 lg:items-end">
          <p className="text-body text-foreground">{hero.founder}</p>
          <Button asChild size="lg" className="max-sm:w-full">
            <a href={mailtoHref(t.contact.mailSubject)}>{hero.cta}</a>
          </Button>
        </div>
      </div>
    </section>
  );
}
