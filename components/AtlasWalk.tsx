"use client";

import dynamic from "next/dynamic";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import AtlasBackdrop from "@/components/AtlasBackdrop";
import {
  ACCENTS,
  WALK_BEATS,
  WALK_DESKTOP,
  WALK_MOBILE,
  WALK_TEXT_TOP,
  WALK_TEXT_TOP_SHORT,
  WALK_TEXT_WIDTH,
  beatAt,
  emptyStage,
  finaleAt,
  introAt,
  panelAt,
  progressOfStep,
  stageAt,
  stepFillAt,
} from "@/lib/atlas";
import type { Service, ServiceCopy } from "@/lib/translations";

const BrainCanvas = dynamic(() => import("@/components/BrainCanvas"), {
  ssr: false,
  loading: () => null,
});

/* ─────────────────────────────────────────────────────────────────────────
   El recorrido.

   La sección se fija en pantalla y el scroll deja de mover la página para
   mover UNA cosa: el compás (§ lib/atlas.ts). Todo lo demás —qué pieza está
   fuera, cuánto ha viajado, qué texto se lee, cuánto se ha llenado el carril—
   es una función pura de ese número. No hay estado que sincronizar entre la
   escena y el texto porque no hay dos estados: hay uno.

   Nada de esto pasa por React. El compás vive en un MotionValue, los paneles
   leen transformaciones suyas y la escena se escribe en un objeto mutable que
   el bucle de dibujo consulta en cada frame. El único `useState` de todo el
   componente existe para `aria-current`, y solo cambia siete veces en todo el
   recorrido.
   ───────────────────────────────────────────────────────────────────────── */

/* Cuánto scroll cuesta un compás. Con ocho compases, la sección mide algo más
   de seis pantallas: cada paso se cubre con un gesto de rueda o un barrido de
   dedo, que es la unidad en la que la gente scrollea. */
const BEAT_VH = 64;

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B8E6] focus-visible:rounded-sm";

/* El panel se desplaza despacio mientras dura su compás: es la única pista de
   que lo que mueve la sección es el scroll y no un temporizador. Acotado, para
   que el texto no salga de su sitio cuando se cruza un compás de golpe. */
const DRIFT_PX = 26;

function usePanel(beat: MotionValue<number>, at: (beat: number) => number, center: number) {
  const opacity = useTransform(beat, at);
  const y = useTransform(beat, (b) =>
    Math.max(-DRIFT_PX, Math.min(DRIFT_PX, (center - b) * DRIFT_PX * 1.6)),
  );
  /* Un panel invisible no debe poder seleccionarse: con ocho superpuestos,
     arrastrar el cursor por el titular se llevaría el texto de los otros
     siete. Los que no se ven dejan de existir para el puntero; el que se lee,
     no. Para un lector de pantalla siguen estando los ocho, en orden. */
  const pointerEvents = useTransform(opacity, (v): "auto" | "none" =>
    v > 0.55 ? "auto" : "none",
  );
  return { opacity, y, pointerEvents };
}

/** Marco común de los tres tipos de panel: mismo sitio, misma caja. */
const PANEL_CLASS =
  "absolute inset-0 flex flex-col justify-start lg:justify-center";

function CapabilityPanel({
  service,
  index,
  beat,
  problemLabel,
}: {
  service: Service;
  index: number;
  beat: MotionValue<number>;
  problemLabel: string;
}) {
  const accent = ACCENTS[index];
  const { opacity, y, pointerEvents } = usePanel(
    beat,
    (b) => panelAt(index, b),
    index,
  );

  return (
    <motion.article
      data-walk-panel
      style={{ opacity, y, pointerEvents }}
      className={PANEL_CLASS}
    >
      <div className="flex items-center gap-3">
        {/* Ningún texto de la sección baja del 50% de blanco: medido sobre el
            punto más claro del fondo, ahí se queda en 4.99:1 y al 45% ya cae a
            4.32:1. «/ 06» no es adorno —dice cuánto queda—, así que cumple. */}
        <span className="font-mono text-[0.6875rem] tabular-nums tracking-[0.16em] text-white/70">
          {String(index + 1).padStart(2, "0")}
          <span className="text-white/50"> / 06</span>
        </span>
        <span
          aria-hidden
          className="h-px w-7"
          style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }}
        />
        {/* El acento va a plena opacidad: medido sobre el fondo de la sección,
            el más flojo de los seis (#8F6BFF) da 4.54:1 y el más brillante
            9.6:1. Rebajarlo un 30%, como haría cualquier «tono sutil», tira
            los seis por debajo de AA. */}
        <span
          className="text-[0.6875rem] font-semibold uppercase leading-[1.3] tracking-[0.14em]"
          style={{ color: accent }}
        >
          {service.kicker}
        </span>
      </div>

      <h3 className="mt-4 text-[clamp(1.375rem,2.6vw,2.25rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-white lg:mt-5">
        {service.title}
      </h3>

      <p className="mt-4 max-w-[32rem] text-[0.875rem] leading-[1.6] text-white/75 lg:mt-5 lg:text-[0.9375rem]">
        {service.solution}
      </p>

      <p className="mt-5 max-w-[32rem] border-l border-white/[0.14] pl-4 text-[0.75rem] leading-[1.55] text-white/60 lg:mt-6 lg:text-[0.8125rem]">
        <span
          className="mr-1.5 font-semibold uppercase tracking-[0.1em]"
          style={{ color: accent }}
        >
          {problemLabel}
        </span>
        {service.problem}
      </p>
    </motion.article>
  );
}

function IntroPanel({ copy, beat }: { copy: ServiceCopy; beat: MotionValue<number> }) {
  const { opacity, y, pointerEvents } = usePanel(beat, introAt, -1.5);

  return (
    /* No es un <article>: lo que contiene es el titular de la sección, no una
       de las seis piezas. */
    <motion.div
      data-walk-panel
      style={{ opacity, y, pointerEvents }}
      className={PANEL_CLASS}
    >
      {/* 75% y no 60%: al 60 se queda en 4.57:1, que pasa por los pelos y deja
          de pasar en cuanto el degradado del fondo lo alcanza. */}
      <p className="font-mono text-[0.6875rem] uppercase tracking-[0.22em] text-[#D9B8E6]/75">
        {copy.eyebrow}
      </p>
      <h2 className="mt-4 text-[clamp(1.75rem,3.6vw,2.85rem)] font-semibold leading-[1.0] tracking-[-0.045em] text-white">
        <span className="block">{copy.heading1}</span>
        <span className="block bg-gradient-to-r from-[#D9B8E6] via-[#AD74C3] to-[#C8F4FF] bg-clip-text text-transparent">
          {copy.heading2}
        </span>
      </h2>
      <p className="mt-5 max-w-[30rem] text-[0.875rem] leading-[1.55] text-white/60 lg:text-[0.9375rem]">
        {copy.sub}
      </p>

      {/* La única indicación de que hay que seguir bajando, y solo mientras es
          verdad que no ha pasado nada todavía. */}
      <motion.span
        aria-hidden
        animate={{ y: [0, 6, 0], opacity: [0.75, 0.3, 0.75] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="mt-6 flex h-7 w-7 items-center justify-center rounded-full border border-white/25 text-white lg:mt-9"
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </motion.span>
    </motion.div>
  );
}

function FinalePanel({ copy, beat }: { copy: ServiceCopy; beat: MotionValue<number> }) {
  const { opacity, y, pointerEvents } = usePanel(beat, finaleAt, 6.2);

  return (
    <motion.div
      data-walk-panel
      style={{ opacity, y, pointerEvents }}
      className={PANEL_CLASS}
    >
      <p className="text-[clamp(1.5rem,2.9vw,2.4rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
        <span className="bg-gradient-to-r from-[#D9B8E6] via-[#AD74C3] to-[#C8F4FF] bg-clip-text text-transparent">
          {copy.heading2}
        </span>
      </p>
      {/* El resumen no repite ni un problema ni una solución: solo nombra las
          seis piezas que acaban de volver al volumen, cada una con la luz que
          se le ha visto. Es un índice, no un segundo recorrido. */}
      <ol className="mt-6 space-y-2 lg:mt-7 lg:space-y-2.5">
        {copy.items.map((service, i) => (
          <li
            key={service.title}
            className="flex items-center gap-3 text-[0.8125rem] leading-[1.35] text-white/75"
          >
            <span
              aria-hidden
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: ACCENTS[i], boxShadow: `0 0 10px ${ACCENTS[i]}66` }}
            />
            {service.title}
          </li>
        ))}
      </ol>
    </motion.div>
  );
}

function RailStep({
  index,
  beat,
  label,
  active,
  onSelect,
}: {
  index: number;
  beat: MotionValue<number>;
  label: string;
  active: boolean;
  onSelect: (index: number) => void;
}) {
  const fill = useTransform(beat, (b) => stepFillAt(index, b));

  return (
    <li className="flex-1 lg:flex-none">
      <button
        type="button"
        onClick={() => onSelect(index)}
        aria-label={label}
        aria-current={active ? "step" : undefined}
        /* El trazo mide 3 px de grosor; la zona de pulsación, 35 px de alto en
           el dedo y 24×28 en el puntero. Con py-2.5 el objetivo táctil medía
           23 px —un píxel por debajo del mínimo de WCAG 2.5.8—, y el precio de
           arreglarlo son 12 px que el panel de texto no echa en falta: en el
           teléfono más corto que se sirve quedan 48 px de sobra. */
        className={`group flex w-full items-center justify-center py-4 lg:h-7 lg:w-6 lg:py-0 ${FOCUS_RING}`}
      >
        {/* La pista vacía es lo único que dibuja un paso al que aún no has
            llegado, y esos pasos son controles: WCAG 1.4.11 les pide 3:1. Al
            15% de blanco —que es lo que pide el ojo para un carril discreto—
            se quedaba en 1.45:1; al 35% da 3.07:1. Medido sobre #0d0214. */}
        <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-white/35 transition-colors duration-300 group-hover:bg-white/55 lg:h-full lg:w-[3px]">
          <motion.span
            style={{ scaleX: fill, background: ACCENTS[index] }}
            className="absolute inset-0 block origin-left rounded-full lg:hidden"
          />
          <motion.span
            style={{ scaleY: fill, background: ACCENTS[index] }}
            className="absolute inset-0 hidden origin-top rounded-full lg:block"
          />
        </span>
      </button>
    </li>
  );
}

export default function AtlasWalk({
  copy,
  isDesktop,
}: {
  copy: ServiceCopy;
  /** null hasta que se resuelve la consulta de medios. */
  isDesktop: boolean | null;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stage = useRef(emptyStage());
  const layout = isDesktop === false ? WALK_MOBILE : WALK_DESKTOP;

  /* El progreso va de 0 cuando la sección se fija a 1 cuando se suelta. */
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const beat = useTransform(scrollYProgress, beatAt);

  /* La escena se escribe fuera de React: es el destino que el modelo persigue
     en cada frame. */
  useMotionValueEvent(beat, "change", (b) => stageAt(b, layout, stage.current));
  useEffect(() => {
    stageAt(beat.get(), layout, stage.current);
  }, [beat, layout]);

  /* Único estado de React de la sección, y solo existe para `aria-current`:
     durante la entrada todavía no hay paso en curso, y de ahí el −1. */
  const [active, setActive] = useState(-1);
  useMotionValueEvent(beat, "change", (b) => {
    const next = b < -0.5 ? -1 : Math.min(5, Math.round(b));
    setActive((current) => (current === next ? current : next));
  });

  /* El carril no es decoración: lleva a su paso. Se calcula contra la altura
     real de la pista para que no dependa de que BEAT_VH y el CSS coincidan. */
  const goToStep = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const travel = track.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + travel * progressOfStep(index),
      behavior: "smooth",
    });
  }, []);

  return (
    <div
      ref={trackRef}
      data-walk-track
      className="relative"
      style={{ height: `calc(100svh + ${WALK_BEATS * BEAT_VH}svh)` }}
    >
      {/* Sin JS no hay compás, así que no hay recorrido: la pista se suelta y
          los ocho paneles se leen uno detrás de otro, que es exactamente el
          mismo contenido en el mismo orden. */}
      <noscript
        dangerouslySetInnerHTML={{
          __html: `<style>
            [data-walk-track]{height:auto!important}
            [data-walk-stage]{position:static!important;height:auto!important}
            [data-walk-zone]{position:static!important;width:auto!important;padding:0}
            [data-walk-panels]{display:block}
            [data-walk-panel]{position:static!important;opacity:1!important;transform:none!important;padding-block:2rem}
            [data-walk-rail]{display:none!important}
          </style>`,
        }}
      />

      <div data-walk-stage className="sticky top-0 h-[100svh] overflow-hidden">
        <AtlasBackdrop />
        <div className="relative mx-auto h-full w-full max-w-6xl">
          {/* El lienzo cubre la caja ENTERA, incluido el ancho que ocupa el
              texto: las fracciones de lib/atlas.ts están medidas contra ella. */}
          {isDesktop !== null && <BrainCanvas stage={stage} />}

          {/* Zona de texto. En escritorio es la columna izquierda y en móvil la
              banda inferior; en los dos casos es el complemento exacto del
              corredor por el que viajan las piezas. */}
          <div
            data-walk-zone
            /* Solo propiedades largas y sin atajos: `inset-x`/`inset-y` generan
               `inset-inline`/`inset-block`, y una variante lg de un atajo
               contra una base de propiedad larga depende del orden del CSS
               generado, que no es algo sobre lo que apoyar una maqueta. */
            className="absolute bottom-0 left-0 right-0 top-[var(--walk-top)] px-5 pt-1 sm:px-6 max-lg:[@media(max-height:720px)]:top-[var(--walk-top-short)] lg:right-auto lg:top-0 lg:w-[var(--walk-text)] lg:pr-6 lg:pt-0"
            style={
              {
                "--walk-top": `${WALK_TEXT_TOP * 100}%`,
                "--walk-top-short": `${WALK_TEXT_TOP_SHORT * 100}%`,
                "--walk-text": `${WALK_TEXT_WIDTH * 100}%`,
              } as React.CSSProperties
            }
          >
            <div className="flex h-full flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
              <ol
                data-walk-rail
                className="flex shrink-0 gap-1.5 lg:flex-col lg:gap-2"
              >
                {copy.items.map((service, i) => (
                  <RailStep
                    key={service.title}
                    index={i}
                    beat={beat}
                    label={`${i + 1}. ${service.title}`}
                    active={active === i}
                    onSelect={goToStep}
                  />
                ))}
              </ol>

              <div
                data-walk-panels
                className="relative min-h-0 flex-1 lg:self-stretch"
              >
                <IntroPanel copy={copy} beat={beat} />
                {copy.items.map((service, i) => (
                  <CapabilityPanel
                    key={service.title}
                    service={service}
                    index={i}
                    beat={beat}
                    problemLabel={copy.theProblem}
                  />
                ))}
                <FinalePanel copy={copy} beat={beat} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
