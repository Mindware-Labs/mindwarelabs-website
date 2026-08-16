"use client";

import {
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LangProvider";
import {
  ACCENTS,
  DESKTOP_DIAMETER,
  DESKTOP_SLOTS,
  DESKTOP_STRETCH,
  DESKTOP_TEXT_WIDTH,
  MOBILE_DIAMETER,
  MOBILE_SLOTS,
  MOBILE_STRETCH,
  MOBILE_TEXT_LEFT,
} from "@/lib/atlas";

const BrainCanvas = dynamic(() => import("@/components/BrainCanvas"), {
  ssr: false,
  loading: () => null,
});

/* ─────────────────────────────────────────────────────────────────────────
   Atlas de capacidades.

   La sección no presenta seis servicios al lado de un cerebro: presenta UN
   cerebro abierto en seis piezas. Al entrar en pantalla el volumen se separa
   —cada lóbulo viaja a su sitio y las fibras que los unían se estiran en vez de
   desaparecer— y ahí se queda. Las seis capacidades están escritas enteras,
   incluido el problema que resuelve cada una, desde el primer fotograma: no hay
   nada que desplegar, ni que scrollear, ni que descubrir.

   El puntero solo añade énfasis: la pieza señalada sube a pleno brillo y las
   otras cinco bajan a un suelo —nunca se apagan, es una invariante del shader—.
   Como no esconde nada, no hace falta que sea un control: no hay seis paradas
   de tabulación para un efecto decorativo, y quien navega con teclado lee
   exactamente lo mismo.

   La caja del atlas tiene proporción fija y las seis ranuras son fracciones de
   ella (lib/atlas.ts). El CSS las usa como porcentajes y el shader las convierte
   a NDC, así que la pieza y su texto caen en el mismo sitio sin medir nada en
   tiempo de ejecución. El texto vive FUERA del corredor por el que viajan las
   piezas, y como todas las fibras unen piezas y el corredor es convexo, ninguna
   fibra puede cruzar una columna de texto. El contraste no depende de un velo
   ni de una medición posterior: es geometría.
   ───────────────────────────────────────────────────────────────────────── */

type Service = {
  title: string;
  kicker: string;
  problem: string;
  solution: string;
};

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return isDesktop;
}

/* Colocación en la rejilla, escrita a mano y no compuesta: Tailwind necesita
   ver la clase entera en el archivo para generarla. En móvil los seis rótulos
   bajan por la columna derecha; en escritorio alternan flanco y comparten fila
   de dos en dos. */
const PLACEMENT = [
  "col-start-2 row-start-1 lg:col-start-1 lg:row-start-1",
  "col-start-2 row-start-2 lg:col-start-3 lg:row-start-1",
  "col-start-2 row-start-3 lg:col-start-1 lg:row-start-2",
  "col-start-2 row-start-4 lg:col-start-3 lg:row-start-2",
  "col-start-2 row-start-5 lg:col-start-1 lg:row-start-3",
  "col-start-2 row-start-6 lg:col-start-3 lg:row-start-3",
] as const;

function CapabilityPlate({
  service,
  index,
  focused,
  onEnter,
  problemLabel,
}: {
  service: Service;
  index: number;
  focused: boolean;
  onEnter: (index: number) => void;
  problemLabel: string;
}) {
  const accent = ACCENTS[index];
  const right = index % 2 === 1;

  return (
    <article
      onPointerEnter={() => onEnter(index)}
      /* Sin onClick ni role: no hay nada detrás que activar. El puntero
         subraya, no revela. */
      className={`pointer-events-auto self-center ${PLACEMENT[index]} ${
        right ? "lg:text-right" : ""
      }`}
    >
      {/* Ninguna de estas piezas atenúa su color para marcar el reposo. Medido
          sobre #0d0214: el kicker al 66% del acento se queda en 2.95:1 con
          #8F6BFF y en 3.39:1 con #748BFF, y el numeral al 32% de blanco en
          2.74:1 — por debajo de AA los tres. La diferencia entre reposo y foco
          la llevan la guía, el título y el propio lóbulo, que es donde puede
          costar contraste sin que nadie pierda una palabra. */}
      <div className={`flex items-center gap-2.5 ${right ? "lg:flex-row-reverse" : ""}`}>
        <span
          className="font-mono text-[0.6875rem] tabular-nums tracking-[0.14em] transition-colors duration-500"
          style={{ color: focused ? "#FFFFFF" : "rgba(255,255,255,0.55)" }}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <span
          className="text-[0.6875rem] font-semibold uppercase leading-[1.3] tracking-[0.13em]"
          style={{ color: accent }}
        >
          {service.kicker}
        </span>
        {/* Guía: el trazo corto que en una lámina anatómica va del rótulo a la
            pieza. Apunta al corredor, y por eso cambia de lado con la columna. */}
        <span
          aria-hidden
          className="hidden h-px flex-1 transition-opacity duration-500 lg:block"
          style={{
            background: right
              ? `linear-gradient(270deg, ${accent}, transparent)`
              : `linear-gradient(90deg, ${accent}, transparent)`,
            opacity: focused ? 0.9 : 0.28,
          }}
        />
      </div>

      <h3
        className={`mt-1.5 text-[clamp(0.9375rem,1.3vw,1.15rem)] font-semibold leading-[1.2] tracking-[-0.02em] transition-colors duration-500 ${
          focused ? "text-white" : "text-white/86"
        }`}
      >
        {service.title}
      </h3>

      <p
        /* Medio punto menos en móvil: la columna mide 208 px y cada línea que
           se ahorra son 18 px sobre seis filas. Sigue muy por encima de AA
           (9.3:1) y del mínimo de cuerpo legible. */
        className={`mt-2 text-[0.78125rem] leading-[1.42] transition-colors duration-500 lg:text-[0.8125rem] ${
          focused ? "text-white/82" : "text-white/68"
        }`}
      >
        {service.solution}
      </p>

      <p
        className={`mt-2 text-[0.71875rem] leading-[1.42] transition-colors duration-500 lg:text-[0.75rem] ${
          focused ? "text-white/72" : "text-white/56"
        }`}
      >
        <span
          className="mr-1.5 font-semibold uppercase tracking-[0.1em]"
          style={{ color: accent }}
        >
          {problemLabel}
        </span>
        {service.problem}
      </p>
    </article>
  );
}

export default function AtlasSection() {
  const { t } = useLang();
  const services = t.services.items;
  const reducedMotion = useReducedMotion() ?? false;
  const isDesktop = useIsDesktop();

  const atlasRef = useRef<HTMLDivElement>(null);
  const inView = useInView(atlasRef, { once: true, amount: 0.25 });

  /* Una sola cantidad física gobierna la sección: cuánto está abierto el
     atlas. El muelle es lento y pesado a propósito —el tejido no salta, se
     separa— y con movimiento reducido ya nace abierto. */
  const separateTarget = useMotionValue(reducedMotion ? 1 : 0);
  const separate = useSpring(separateTarget, {
    stiffness: 42,
    damping: 17,
    mass: 1.1,
    restDelta: 0.0008,
  });
  const focus = useMotionValue(-1);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  useEffect(() => {
    if (reducedMotion) {
      separateTarget.set(1);
      separate.jump(1);
      return;
    }
    if (inView) separateTarget.set(1);
  }, [inView, reducedMotion, separate, separateTarget]);

  const setFocused = useCallback(
    (index: number) => {
      setFocusedIndex((current) => (current === index ? current : index));
      focus.set(index);
    },
    [focus],
  );

  const mobile = isDesktop === false;
  const slots = mobile ? MOBILE_SLOTS : DESKTOP_SLOTS;
  const diameter = mobile ? MOBILE_DIAMETER : DESKTOP_DIAMETER;
  const stretch = mobile ? MOBILE_STRETCH : DESKTOP_STRETCH;

  return (
    <section
      id="vertientes"
      data-navbar-theme="dark"
      className="relative bg-[#0d0214] py-14 sm:py-16 xl:py-20"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 44% 46% at 50% 46%, rgba(173,116,195,0.16), transparent 72%), radial-gradient(ellipse 30% 40% at 22% 62%, rgba(70,104,255,0.07), transparent 74%), radial-gradient(ellipse 30% 40% at 78% 38%, rgba(255,112,177,0.055), transparent 74%), linear-gradient(180deg, #190725 0%, #0d0214 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.038]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
            backgroundSize: "38px 38px",
            maskImage:
              "radial-gradient(ellipse 78% 72% at 50% 50%, black 24%, transparent 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.025] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.92' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.7'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6">
        {/* Cabecera desalineada: el titular manda a la izquierda y la entradilla
            cuelga a la derecha, apoyada en la última línea. Un bloque centrado
            con max-w-2xl es la maqueta por defecto de cualquier sitio. */}
        <header className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            {/* 75% y no 60%: al 60 se queda en 4.57:1, que pasa por los pelos y
                deja de pasar en cuanto el degradado del fondo lo alcanza. */}
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.22em] text-[#D9B8E6]/75">
              {t.services.eyebrow}
            </p>
            <h2 className="mt-3 text-[clamp(1.85rem,4vw,3rem)] font-semibold leading-[0.99] tracking-[-0.045em] text-white">
              <span className="block">{t.services.heading1}</span>
              <span className="block bg-gradient-to-r from-[#D9B8E6] via-[#AD74C3] to-[#C8F4FF] bg-clip-text text-transparent">
                {t.services.heading2}
              </span>
            </h2>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-[1.55] text-white/50 lg:col-span-5 lg:mt-0 lg:pb-1">
            {t.services.sub}
          </p>
        </header>

        {/* ── La lámina ──────────────────────────────────────────────────
            Proporción fija y en CSS: las ranuras son fracciones de esta caja,
            así que su alto no puede depender del contenido, y tiene que salir
            ya correcto del servidor para que el móvil no dé un salto al
            hidratar. Los mismos números viven en lib/atlas.ts (*_ASPECT). */}
        <div
          ref={atlasRef}
          onPointerLeave={() => setFocused(-1)}
          /* El tope de 24rem es para la espina, no para el teléfono: su alto es
             una proporción del ancho, así que sin tope una tableta de 820 px la
             estiraba a 3.066 px de caja con 125 px de texto por fila —medido—, y
             de paso inflaba los lóbulos, que también miden en fracciones del
             ancho. La lámina de escritorio no lo necesita porque su proporción
             ya es apaisada. */
          className="relative mx-auto mt-8 aspect-[1/4.05] w-full max-w-[24rem] lg:mt-10 lg:aspect-[1/0.62] lg:max-w-none xl:aspect-[1/0.51]"
        >
          {isDesktop !== null && (
            <BrainCanvas
              separate={separate}
              focus={focus}
              slots={slots}
              diameter={diameter}
              stretch={stretch}
            />
          )}

          {/* Rejilla de rótulos. Seis filas en móvil, tres en escritorio: los
              centros de fila son exactamente las «y» de las ranuras, así que
              cada rótulo queda a la altura de su pieza por construcción. */}
          <div
            className="pointer-events-none absolute inset-0 grid grid-cols-[var(--atlas-text-left)_1fr] grid-rows-6 gap-x-4 lg:grid-cols-[var(--atlas-text)_1fr_var(--atlas-text)] lg:grid-rows-3"
            style={
              {
                "--atlas-text": `${DESKTOP_TEXT_WIDTH * 100}%`,
                "--atlas-text-left": `${MOBILE_TEXT_LEFT * 100}%`,
              } as React.CSSProperties
            }
          >
            {services.map((service, index) => (
              <CapabilityPlate
                key={service.title}
                service={service}
                index={index}
                focused={focusedIndex === index}
                onEnter={setFocused}
                problemLabel={t.services.theProblem}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
