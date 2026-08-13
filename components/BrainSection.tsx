"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const BrainCanvas = dynamic(() => import("@/components/BrainCanvas"), {
  ssr: false,
  loading: () => null,
});

/* PLACEHOLDER — vertientes de ejemplo hasta que se cierre el catálogo real. */
const BRANCHES = [
  {
    label: "Desarrollo a Medida",
    body: "Placeholder. Aquí va la descripción de esta vertiente: qué problema resuelve y cómo lo abordamos.",
  },
  {
    label: "Sistemas Internos",
    body: "Placeholder. Aquí va la descripción de esta vertiente: qué problema resuelve y cómo lo abordamos.",
  },
  {
    label: "Automatización",
    body: "Placeholder. Aquí va la descripción de esta vertiente: qué problema resuelve y cómo lo abordamos.",
  },
  {
    label: "Arquitectura Cloud",
    body: "Placeholder. Aquí va la descripción de esta vertiente: qué problema resuelve y cómo lo abordamos.",
  },
  {
    label: "Integraciones & APIs",
    body: "Placeholder. Aquí va la descripción de esta vertiente: qué problema resuelve y cómo lo abordamos.",
  },
  {
    label: "Datos & IA",
    body: "Placeholder. Aquí va la descripción de esta vertiente: qué problema resuelve y cómo lo abordamos.",
  },
];

/* Reparto del recorrido: el primer 15% es la presentación y el 85% restante los
   seis pasos. Cuadra con la pista de 400svh = 100 de pantalla fija + 45 de
   presentación + 6×42. */
const INTRO_END = 0.15;
const STEP_SPAN = (1 - INTRO_END) / BRANCHES.length;

/* Umbrales de cambio de escena, con histéresis: se entra en la fase de pasos
   al 8% del recorrido y no se vuelve a la presentación hasta bajar del 4%. Sin
   esa separación, quedarse parado justo en el umbral haría parpadear la escena
   entera con cada micro-movimiento de la rueda. Ambos caen holgadamente antes
   de INTRO_END, así que la escena ya está montada cuando arranca el paso 1. */
const PHASE_IN = 0.08;
const PHASE_OUT = 0.04;

/* Fracción de su caja que ocupa el modelo en su posición más ancha. Tiene que
   coincidir con FILL en BrainModel: de ahí sale dónde empiezan las ramas. */
const FILL = 0.96;

/* Escala de la caja del cerebro en cada fase. En la presentación es el
   protagonista; en los pasos cede sitio a la columna de texto. */
const INTRO_SCALE = 0.92;
const STEPS_SCALE = 0.76;

/* Longitud mínima de la rama en la fase de pasos. De aquí sale la posición
   horizontal del cerebro: centrarlo sin más en la columna izquierda lo dejaba
   a 23px del arranque de las etiquetas y las ramas quedaban en muñones. */
const MIN_BRANCH = 64;

/* La rejilla de dos columnas: [1fr 1.05fr] con gap-10. */
const COL_RATIO = 1.05;
const COL_GAP = 40;

const INTRO_LABEL_FRAC = 0.14; // ancla de las etiquetas de presentación
const INTRO_ROW_FRAC = [0.22, 0.5, 0.78];
const BRANCH_GAP = 16; // separación entre el borde del cerebro y su rama

export default function BrainSection() {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState<"intro" | "steps">("intro");

  /* La geometría se mide en píxeles reales en vez de trabajar en un viewBox
     0–100 estirado: con preserveAspectRatio="none" los círculos salían elipses
     y las curvas deformadas, que es lo que se veía en la captura. */
  const [stage, setStage] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setStage((prev) =>
        Math.round(r.width) === prev.w && Math.round(r.height) === prev.h
          ? prev
          : { w: Math.round(r.width), h: Math.round(r.height) },
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(
      BRANCHES.length - 1,
      Math.max(0, Math.floor((v - INTRO_END) / STEP_SPAN)),
    );
    setActive((prev) => (prev === next ? prev : next));

    /* El cambio de escena es discreto, no proporcional al scroll. Antes el
       cerebro se desplazaba linealmente con el progreso mientras la capa de
       pasos no aparecía hasta el 75% de ese recorrido: entre medias el cerebro
       derivaba a la izquierda con la derecha vacía. Con histéresis para que no
       parpadee al quedarse justo en el umbral. */
    setPhase((prev) => {
      if (prev === "intro" && v > PHASE_IN) return "steps";
      if (prev === "steps" && v < PHASE_OUT) return "intro";
      return prev;
    });
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 26,
    mass: 0.7,
  });

  /* ── Geometría derivada, toda en píxeles del escenario ─────────────────── */
  const { w, h } = stage;
  /* La caja del cerebro es un cuadrado mandado por la altura: así nunca se sale
     del escenario por arriba ni por abajo, sea cual sea el ancho. */
  const box = h;
  const introR = (box * INTRO_SCALE * FILL) / 2;
  const stepsR = (box * STEPS_SCALE * FILL) / 2;
  const leftColW = (w - COL_GAP) / (1 + COL_RATIO);
  const introCx = w / 2;
  const cy = h / 2;
  const stepsEndX = leftColW + COL_GAP - 14;

  /* El cerebro se coloca lo justo a la izquierda para que su rama mida al menos
     MIN_BRANCH, y nunca tanto como para salirse del escenario por la izquierda
     (de ahí el max con su propio radio). */
  const stepsCx = Math.max(stepsR, stepsEndX - MIN_BRANCH - stepsR - BRANCH_GAP);

  /* El cerebro va a la posición de la escena activa, no a una interpolación
     del scroll: el spring hace todo el viaje de una vez en cuanto la escena
     cambia, y las dos capas se cruzan en ese mismo instante.

     El objetivo TIENE que ser un MotionValue. Con un número suelto, useSpring
     no reapunta nunca: useFollowValue lo lee solo en el primer render y
     attachFollow únicamente se suscribe si la fuente es un MotionValue. */
  const xTarget = useMotionValue(0);
  const scaleTarget = useMotionValue(INTRO_SCALE);

  useEffect(() => {
    xTarget.set(phase === "steps" ? stepsCx - introCx : 0);
    scaleTarget.set(phase === "steps" ? STEPS_SCALE : INTRO_SCALE);
  }, [phase, stepsCx, introCx, xTarget, scaleTarget]);

  const springCfg = { stiffness: 110, damping: 22, mass: 0.9 };
  const xSpring = useSpring(xTarget, springCfg);
  const scaleSpring = useSpring(scaleTarget, springCfg);
  const brainX = useTransform(xSpring, (v) => `${v}px`);
  const brainScale = useTransform(scaleSpring, (v) => `${v}`);

  /* La rotación sí sigue al scroll: media vuelta por paso. */
  const rotation = useTransform(smooth, [INTRO_END, 1], [0, Math.PI * 6]);

  const rowCy = (i: number) => ((i + 0.5) / BRANCHES.length) * h;
  const stepsStartX = stepsCx + stepsR + BRANCH_GAP;
  const ready = w > 0 && h > 0;

  return (
    <section
      id="vertientes"
      ref={ref}
      data-navbar-theme="dark"
      className="relative bg-[#1E0A2E] lg:h-[400svh]"
    >
      <div className="relative lg:sticky lg:top-0 lg:h-[100svh] overflow-hidden flex flex-col justify-center py-20 lg:py-0">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 45% 55% at 50% 55%, rgba(173,116,195,0.16), transparent 70%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "38px 38px",
            maskImage:
              "radial-gradient(ellipse 80% 70% at 50% 50%, black 35%, transparent 100%)",
          }}
        />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          {/* Encabezado centrado: la composición es simétrica y un titular
              alineado a la izquierda peleaba con ella. — PLACEHOLDER */}
          <div className="mb-6 lg:mb-8 text-center">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] backdrop-blur-md px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#AD74C3]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B8E6]">
                Placeholder Eyebrow
              </span>
            </span>
            <h2 className="mt-4 text-[clamp(1.5rem,2.6vw,2rem)] font-bold text-white leading-[1.1] tracking-[-0.03em]">
              Placeholder Heading
            </h2>
          </div>

          <div
            ref={stageRef}
            className="relative h-auto lg:h-[min(660px,68svh)]"
          >
            {/* ── Fase 1: presentación ─────────────────────────────────── */}
            <motion.div
              aria-hidden
              /* Ligado a la escena, no al scroll: entra y sale a la vez que el
                 cerebro se mueve. En móvil está en display:none, así que la
                 opacidad que escriba framer da igual. */
              initial={{ opacity: 1 }}
              animate={{ opacity: phase === "intro" ? 1 : 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="hidden lg:block pointer-events-none absolute inset-0"
            >
              {ready && (
                <svg
                  viewBox={`0 0 ${w} ${h}`}
                  className="absolute inset-0 h-full w-full"
                >
                  {BRANCHES.map((b, i) => {
                    const left = i < 3;
                    const y = INTRO_ROW_FRAC[i % 3] * h;
                    const sx = left
                      ? introCx - introR - BRANCH_GAP
                      : introCx + introR + BRANCH_GAP;
                    const ex = left
                      ? INTRO_LABEL_FRAC * w + 22
                      : w - INTRO_LABEL_FRAC * w - 22;
                    const dx = (ex - sx) * 0.55;
                    return (
                      <g key={b.label}>
                        <motion.path
                          d={`M ${sx} ${cy} C ${sx + dx} ${cy}, ${ex - dx} ${y}, ${ex} ${y}`}
                          fill="none"
                          stroke="#AD74C3"
                          strokeOpacity={0.45}
                          strokeWidth={1.25}
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          whileInView={{ pathLength: 1 }}
                          viewport={{ once: true, margin: "-80px" }}
                          transition={{
                            duration: 0.8,
                            delay: 0.1 + i * 0.07,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                        {/* viewBox en píxeles reales: el círculo sale redondo */}
                        <circle cx={ex} cy={y} r={3.5} fill="#D9B8E6" />
                      </g>
                    );
                  })}
                </svg>
              )}

              {BRANCHES.map((b, i) => {
                const left = i < 3;
                return (
                  <div
                    key={b.label}
                    style={{
                      left: left
                        ? `${INTRO_LABEL_FRAC * 100}%`
                        : `${100 - INTRO_LABEL_FRAC * 100}%`,
                      top: `${INTRO_ROW_FRAC[i % 3] * 100}%`,
                      transform: left
                        ? "translate(-100%, -50%)"
                        : "translate(0, -50%)",
                    }}
                    className={`absolute w-40 ${left ? "text-right" : "text-left"}`}
                  >
                    <p className="text-[15px] font-semibold text-white leading-snug">
                      {b.label}
                    </p>
                  </div>
                );
              })}
            </motion.div>

            {/* ── Fase 2: pasos ────────────────────────────────────────── */}
            <motion.div
              /* initial explícito: sin él framer no escribe nada en el montaje
                 y la capa se queda a la opacidad 1 que le da el CSS, o sea
                 visible desde el principio encima de la presentación. */
              initial={{ opacity: 0 }}
              animate={{ opacity: phase === "steps" ? 1 : 0 }}
              transition={{ duration: 0.35, ease: "easeOut", delay: 0.12 }}
              className="hidden lg:block pointer-events-none absolute inset-0"
            >
              {ready && (
                <svg
                  aria-hidden
                  viewBox={`0 0 ${w} ${h}`}
                  className="absolute inset-0 h-full w-full"
                >
                  <defs>
                    <linearGradient
                      id="branch-stroke"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#AD74C3" stopOpacity="0" />
                      <stop
                        offset="100%"
                        stopColor="#D9B8E6"
                        stopOpacity="1"
                      />
                    </linearGradient>
                  </defs>
                  {BRANCHES.map((b, i) => {
                    const y = rowCy(i);
                    const isActive = i === active;
                    const dx = (stepsEndX - stepsStartX) * 0.55;
                    return (
                      <g key={b.label}>
                        <motion.path
                          d={`M ${stepsStartX} ${cy} C ${stepsStartX + dx} ${cy}, ${stepsEndX - dx} ${y}, ${stepsEndX} ${y}`}
                          fill="none"
                          stroke="url(#branch-stroke)"
                          strokeLinecap="round"
                          animate={{
                            strokeWidth: isActive ? 2.2 : 1,
                            opacity: isActive ? 1 : 0.26,
                          }}
                          transition={{ duration: 0.45, ease: "easeOut" }}
                        />
                        <motion.circle
                          cx={stepsEndX}
                          cy={y}
                          r={3.5}
                          fill="#D9B8E6"
                          animate={{ opacity: isActive ? 1 : 0.28 }}
                          transition={{ duration: 0.45 }}
                        />
                      </g>
                    );
                  })}
                </svg>
              )}

              {/* Filas de 1fr con el contenido centrado: el centro de cada fila
                  —y con él el extremo de su rama— no se mueve al expandirse. */}
              <div
                className="absolute top-0 h-full grid grid-rows-6"
                style={{
                  left: `${leftColW + COL_GAP}px`,
                  right: 0,
                }}
              >
                {BRANCHES.map((b, i) => {
                  const isActive = i === active;
                  return (
                    <div
                      key={b.label}
                      className="flex flex-col justify-center min-h-0 overflow-hidden"
                    >
                      <div className="flex items-baseline gap-3">
                        <span
                          className={`text-[11px] font-semibold tabular-nums tracking-[0.18em] text-[#AD74C3] transition-opacity duration-500 ${
                            isActive ? "opacity-100" : "opacity-40"
                          }`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {/* El tamaño va por clase: dos utilidades arbitrarias de
                            font-size compiten en la cascada y solo puede existir
                            una a la vez. */}
                        <h3
                          className={`font-bold text-white leading-[1.12] tracking-[-0.025em] transition-[font-size,opacity] duration-500 ease-out ${
                            isActive
                              ? "text-[1.85rem] opacity-100"
                              : "text-[1.05rem] opacity-40"
                          }`}
                        >
                          {b.label}
                        </h3>
                      </div>
                      <p
                        className={`mt-2 max-w-md text-[14px] leading-relaxed text-white/65 line-clamp-2 transition-opacity duration-500 ${
                          isActive ? "opacity-100" : "opacity-0"
                        }`}
                      >
                        {b.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* ── El cerebro: una sola instancia ───────────────────────── */}
            <motion.div
              style={
                {
                  "--brain-x": brainX,
                  "--brain-scale": brainScale,
                } as React.CSSProperties
              }
              className="relative mx-auto w-full max-w-sm aspect-square lg:absolute lg:inset-0 lg:mx-0 lg:max-w-none lg:aspect-auto lg:flex lg:items-center lg:justify-center lg:[transform:translateX(var(--brain-x))_scale(var(--brain-scale))]"
            >
              {/* Cuadrado mandado por la altura del escenario */}
              <div className="h-full w-full lg:h-full lg:w-auto lg:aspect-square">
                <BrainCanvas scrollRotation={rotation} />
              </div>
            </motion.div>

            {/* Móvil: sin coreografía */}
            <div className="lg:hidden mt-10 space-y-6">
              {BRANCHES.map((b, i) => (
                <div key={b.label} className="border-l border-[#AD74C3]/40 pl-4">
                  <div className="flex items-baseline gap-3">
                    <span className="text-[11px] font-semibold tabular-nums tracking-[0.18em] text-[#AD74C3]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-[1.25rem] font-bold text-white leading-[1.12] tracking-[-0.025em]">
                      {b.label}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-white/65">
                    {b.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
