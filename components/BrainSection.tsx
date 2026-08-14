"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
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

const BRANCHES = [
  {
    label: "Ingeniería de Software a Medida",
    body: "Desarrollamos soluciones a medida, no atajos.",
  },
  {
    label: "Modernización de Sistemas Críticos",
    body: "Transformamos tu legado en ventaja competitiva.",
  },
  {
    label: "Automatización de Procesos Inteligente",
    body: "Elevamos la eficiencia operativa mediante la IA.",
  },
  {
    label: "Nube Híbrida y Escalable",
    body: "Arquitecturas robustas que crecen con tu negocio.",
  },
  {
    label: "Integración de APIs y Microservicios",
    body: "Conectamos tus sistemas para un flujo de datos unificado.",
  },
  {
    label: "Estrategia de Datos e IA Aplicada",
    body: "Convertimos tus datos en decisiones estratégicas.",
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

type Point = { x: number; y: number };

/* Posición sobre una Bézier cúbica. Los dos micro-nodos intermedios se
   calculan con la misma curva que se dibuja, así nunca parecen flotantes. */
function cubicPoint(
  start: Point,
  controlA: Point,
  controlB: Point,
  end: Point,
  t: number,
) {
  const mt = 1 - t;
  return {
    x:
      mt * mt * mt * start.x +
      3 * mt * mt * t * controlA.x +
      3 * mt * t * t * controlB.x +
      t * t * t * end.x,
    y:
      mt * mt * mt * start.y +
      3 * mt * mt * t * controlA.y +
      3 * mt * t * t * controlB.y +
      t * t * t * end.y,
  };
}

export default function BrainSection() {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState<"intro" | "steps">("intro");
  const reducedMotion = useReducedMotion() ?? false;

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

  /* Tres vueltas durante el recorrido completo; queda inmóvil para quienes
     hayan solicitado reducir el movimiento en el sistema. */
  const rotation = useTransform(
    smooth,
    [INTRO_END, 1],
    reducedMotion ? [0, 0] : [0, Math.PI * 6],
  );

  const rowCy = (i: number) => ((i + 0.5) / BRANCHES.length) * h;
  const stepsStartX = stepsCx + stepsR + BRANCH_GAP;
  const ready = w > 0 && h > 0;
  /* El halo roza la silueta exterior. Los dos semianillos terminan arriba y
     abajo, detrás de la nube; ahí se perciben como un único circuito sin
     dibujar nada sobre la cara anterior. */
  const haloRx = introR * 0.99;
  const haloRy = introR * 0.97;
  const leftHaloPath = `M ${introCx} ${cy + haloRy} A ${haloRx} ${haloRy} 0 0 1 ${introCx} ${cy - haloRy}`;
  const rightHaloPath = `M ${introCx} ${cy - haloRy} A ${haloRx} ${haloRy} 0 0 1 ${introCx} ${cy + haloRy}`;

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
              "radial-gradient(ellipse 32% 58% at 35% 55%, rgba(70,104,255,0.10), transparent 72%), radial-gradient(ellipse 32% 58% at 65% 55%, rgba(255,112,67,0.085), transparent 72%), radial-gradient(ellipse 48% 58% at 50% 55%, rgba(173,116,195,0.16), transparent 72%), linear-gradient(180deg, #190725 0%, #100418 100%)",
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
              alineado a la izquierda peleaba con ella. */}
          <div className="mb-6 lg:mb-8 text-center">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] backdrop-blur-md px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#AD74C3]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B8E6]">
                Nuestra Arquitectura Cognitiva
              </span>
            </span>
            <h2 className="mt-4 text-[clamp(1.5rem,2.6vw,2rem)] font-bold text-white leading-[1.1] tracking-[-0.03em]">
              Plataforma de Servicios de IA Empresarial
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
                  <defs>
                    {/* Entrada fría a la izquierda; salida cálida a la derecha. */}
                    <linearGradient
                      id="synapse-left"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#6BB9FF" stopOpacity="0.88" />
                      <stop offset="42%" stopColor="#7768FF" stopOpacity="0.92" />
                      <stop offset="100%" stopColor="#D8A7FF" stopOpacity="1" />
                    </linearGradient>
                    <linearGradient
                      id="synapse-right"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#D8A7FF" stopOpacity="1" />
                      <stop offset="50%" stopColor="#CF64D7" stopOpacity="0.94" />
                      <stop offset="100%" stopColor="#FF9B58" stopOpacity="0.9" />
                    </linearGradient>
                    <linearGradient id="ring-cool" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#5EB8FF" stopOpacity="1" />
                      <stop offset="72%" stopColor="#796DFF" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#C783EA" stopOpacity="0.48" />
                    </linearGradient>
                    <linearGradient id="ring-warm" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#C783EA" stopOpacity="0.48" />
                      <stop offset="28%" stopColor="#D85DBD" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#FF965A" stopOpacity="1" />
                    </linearGradient>
                    <filter
                      id="synapse-glow-cool"
                      x="-200%"
                      y="-200%"
                      width="500%"
                      height="500%"
                    >
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feFlood floodColor="#668BFF" floodOpacity="0.85" result="color" />
                      <feComposite in="color" in2="blur" operator="in" result="glow" />
                      <feMerge>
                        <feMergeNode in="glow" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <filter
                      id="synapse-glow-warm"
                      x="-200%"
                      y="-200%"
                      width="500%"
                      height="500%"
                    >
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feFlood floodColor="#FF784D" floodOpacity="0.8" result="color" />
                      <feComposite in="color" in2="blur" operator="in" result="glow" />
                      <feMerge>
                        <feMergeNode in="glow" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Circuito periférico: tres capas por lado. El halo ancho
                      aporta volumen, la fibra fina define la elipse y el tramo
                      segmentado hace visible el procesamiento continuo. */}
                  {[
                    {
                      path: leftHaloPath,
                      gradient: "url(#ring-cool)",
                      filter: "url(#synapse-glow-cool)",
                      direction: -1,
                    },
                    {
                      path: rightHaloPath,
                      gradient: "url(#ring-warm)",
                      filter: "url(#synapse-glow-warm)",
                      direction: 1,
                    },
                  ].map((ring, ringIndex) => (
                    <g key={ringIndex}>
                      <path
                        d={ring.path}
                        fill="none"
                        stroke={ring.gradient}
                        strokeWidth={18}
                        strokeOpacity={0.1}
                        strokeLinecap="round"
                        filter={ring.filter}
                      />
                      {[-4, 0, 4].map((offset, strand) => {
                        const rx = haloRx + offset;
                        const ry = haloRy + offset * 0.55;
                        const d = ringIndex === 0
                          ? `M ${introCx} ${cy + ry} A ${rx} ${ry} 0 0 1 ${introCx} ${cy - ry}`
                          : `M ${introCx} ${cy - ry} A ${rx} ${ry} 0 0 1 ${introCx} ${cy + ry}`;
                        return (
                          <path
                            key={strand}
                            d={d}
                            fill="none"
                            stroke={ring.gradient}
                            strokeWidth={strand === 1 ? 1.35 : 0.55}
                            strokeOpacity={strand === 1 ? 0.76 : 0.34}
                            strokeDasharray={strand === 1 ? "58 12 24 18" : "9 16"}
                            strokeLinecap="round"
                          />
                        );
                      })}
                      <motion.path
                        d={ring.path}
                        fill="none"
                        stroke={ringIndex === 0 ? "#D6E7FF" : "#FFE0CB"}
                        strokeWidth={2.2}
                        strokeOpacity={0.92}
                        strokeDasharray="30 520"
                        strokeLinecap="round"
                        filter={ring.filter}
                        animate={{
                          strokeDashoffset: reducedMotion ? 0 : ring.direction * 550,
                        }}
                        transition={{
                          duration: 7.5,
                          repeat: reducedMotion ? 0 : Infinity,
                          ease: "linear",
                        }}
                      />
                    </g>
                  ))}

                  {BRANCHES.map((b, i) => {
                    const left = i < 3;
                    const row = i % 3;
                    const y = INTRO_ROW_FRAC[i % 3] * h;
                    /* Cada servicio aterriza sobre la elipse periférica. La
                       cara anterior queda completamente libre. */
                    const nodeY = cy + (y - cy) * 0.62;
                    const normalizedY = Math.min(
                      0.999,
                      Math.abs(nodeY - cy) / haloRy,
                    );
                    const cortexHalfWidth =
                      haloRx * Math.sqrt(1 - normalizedY * normalizedY);
                    const nodeX = left
                      ? introCx - cortexHalfWidth
                      : introCx + cortexHalfWidth;
                    const ex = left
                      ? INTRO_LABEL_FRAC * w + 22
                      : w - INTRO_LABEL_FRAC * w - 22;
                    const span = Math.abs(ex - nodeX);
                    const direction = left ? -1 : 1;
                    const inward = -direction;
                    const accent = left ? "#76A9FF" : "#FF9660";
                    const glowFilter = `url(#synapse-glow-${left ? "cool" : "warm"})`;
                    const controlA = {
                      x: nodeX + direction * Math.max(56, span * 0.22),
                      y: nodeY + (row === 1 ? 0 : row === 0 ? -18 : 18),
                    };
                    const controlB = {
                      x: ex - direction * Math.max(46, span * 0.24),
                      y: y + (row === 1 ? 0 : row === 0 ? 12 : -12),
                    };
                    const cortex = { x: nodeX, y: nodeY };
                    const end = { x: ex, y };
                    const path = `M ${cortex.x} ${cortex.y} C ${controlA.x} ${controlA.y}, ${controlB.x} ${controlB.y}, ${end.x} ${end.y}`;
                    const flowPath = left
                      ? `M ${end.x} ${end.y} C ${controlB.x} ${controlB.y}, ${controlA.x} ${controlA.y}, ${cortex.x} ${cortex.y}`
                      : path;
                    const strandOffsets = [-8, -5, -2.5, 0, 2.5, 5, 8];
                    const strandPaths = strandOffsets.map((offset, strand) => {
                      const twist = (strand % 2 === 0 ? 1 : -1) * (3 + row * 1.4);
                      return `M ${cortex.x} ${cortex.y + offset * 0.14} C ${controlA.x} ${controlA.y + offset + twist}, ${controlB.x} ${controlB.y - offset * 0.7}, ${end.x} ${end.y + offset * 0.06}`;
                    });
                    const junctionA = cubicPoint(
                      cortex,
                      controlA,
                      controlB,
                      end,
                      0.34,
                    );
                    const junctionB = cubicPoint(
                      cortex,
                      controlA,
                      controlB,
                      end,
                      0.68,
                    );
                    const terminalEdge = left
                      ? INTRO_LABEL_FRAC * w + 4
                      : w - INTRO_LABEL_FRAC * w - 4;
                    const gradient = `url(#synapse-${left ? "left" : "right"})`;

                    return (
                      <g key={b.label}>
                        <path
                          id={`fiber-data-${i}`}
                          d={flowPath}
                          fill="none"
                          stroke="none"
                        />
                        {/* Dos empalmes tangenciales cosen cada puerto al halo
                            sin proyectar ninguna raíz hacia la cara central. */}
                        {[-1, 1].map((rootDirection) => {
                          const rootEndX = nodeX + inward * 7;
                          const rootEndY = nodeY + rootDirection * 16;
                          return (
                            <g key={rootDirection}>
                              <path
                                d={`M ${nodeX} ${nodeY} Q ${nodeX + inward * 3} ${nodeY + rootDirection * 8}, ${rootEndX} ${rootEndY}`}
                                fill="none"
                                stroke={accent}
                                strokeOpacity={0.32}
                                strokeWidth={0.85}
                                strokeLinecap="round"
                              />
                              <circle
                                cx={rootEndX}
                                cy={rootEndY}
                                r={1.35}
                                fill={accent}
                                opacity={0.58}
                              />
                            </g>
                          );
                        })}

                        {/* Halo volumétrico del ramal exterior. */}
                        <motion.path
                          d={path}
                          fill="none"
                          stroke={accent}
                          strokeOpacity={0.13}
                          strokeWidth={15}
                          strokeLinecap="round"
                          filter={glowFilter}
                          initial={{ pathLength: 0, opacity: 0 }}
                          whileInView={{ pathLength: 1, opacity: 1 }}
                          viewport={{ once: true, margin: "-80px" }}
                          transition={{
                            duration: 1,
                            delay: 0.08 + i * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />

                        {/* Siete filamentos con torsiones independientes crean
                            volumen alrededor de la espina óptica central. */}
                        {strandPaths.map((strandPath, strand) => (
                          <motion.path
                            key={strand}
                            d={strandPath}
                            fill="none"
                            stroke={gradient}
                            strokeWidth={strand === 3 ? 1.25 : 0.48 + (strand % 3) * 0.12}
                            strokeOpacity={strand === 3 ? 0.9 : 0.3 + (strand % 4) * 0.1}
                            strokeLinecap="round"
                            initial={{ pathLength: 0, opacity: 0 }}
                            whileInView={{ pathLength: 1, opacity: 1 }}
                            viewport={{ once: true, margin: "-80px" }}
                            transition={{
                              duration: 0.95 + strand * 0.055,
                              delay: 0.08 + i * 0.055 + strand * 0.018,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        ))}

                        {/* Espina luminosa: compacta el haz sin convertirlo en
                            una línea vectorial uniforme. */}
                        <motion.path
                          d={path}
                          fill="none"
                          stroke={gradient}
                          strokeWidth={1.5}
                          strokeLinecap="round"
                          filter={glowFilter}
                          initial={{ pathLength: 0, opacity: 0 }}
                          whileInView={{ pathLength: 1, opacity: 1 }}
                          viewport={{ once: true, margin: "-80px" }}
                          transition={{
                            duration: 0.9,
                            delay: 0.12 + i * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />

                        {/* Flujo de datos: una trama mínima viaja desde la
                            corteza hacia cada capacidad. */}
                        <motion.path
                          d={path}
                          fill="none"
                          stroke={left ? "#BFD8FF" : "#FFD3B7"}
                          strokeWidth={0.9}
                          strokeLinecap="round"
                          strokeDasharray="1 10 0.5 16"
                          initial={{ opacity: 0, strokeDashoffset: 0 }}
                          whileInView={{ opacity: 0.88 }}
                          animate={{
                            strokeDashoffset: reducedMotion ? 0 : left ? 64 : -64,
                          }}
                          viewport={{ once: true, margin: "-80px" }}
                          transition={{
                            opacity: {
                              duration: 0.5,
                              delay: 0.55 + i * 0.06,
                            },
                            strokeDashoffset: {
                              duration: 2.6 + (i % 3) * 0.25,
                              repeat: reducedMotion ? 0 : Infinity,
                              ease: "linear",
                            },
                          }}
                        />

                        {/* Código microscópico viajando en la dirección real
                            del flujo: entra por 01–03 y sale por 04–06. */}
                        <text
                          fill={accent}
                          fillOpacity={0.46}
                          fontSize={5.2}
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                          letterSpacing={2.1}
                        >
                          <textPath href={`#fiber-data-${i}`} startOffset="-24%">
                            01001 · 11010 · 00111 · 10100
                            {!reducedMotion && (
                              <animate
                                attributeName="startOffset"
                                from="-32%"
                                to="92%"
                                dur={`${8.2 + row * 0.8}s`}
                                repeatCount="indefinite"
                              />
                            )}
                          </textPath>
                        </text>

                        {/* Puerto óptico sobre el anillo periférico. */}
                        <motion.circle
                          cx={nodeX}
                          cy={nodeY}
                          r={13}
                          fill={accent}
                          initial={{ opacity: 0 }}
                          whileInView={{ opacity: 0.14 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.6, delay: 0.24 + i * 0.06 }}
                        />
                        <motion.circle
                          cx={nodeX}
                          cy={nodeY}
                          r={6.5}
                          fill="none"
                          stroke={accent}
                          strokeWidth={1}
                          initial={{ opacity: 0, scale: 0.4 }}
                          whileInView={{ opacity: 0.5, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 0.55,
                            delay: 0.22 + i * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                        <circle
                          cx={nodeX}
                          cy={nodeY}
                          r={2.75}
                          fill="#F8EDFB"
                          filter={glowFilter}
                        />

                        {/* Dos relés apoyados exactamente sobre la Bézier. */}
                        {[junctionA, junctionB].map((junction, junctionIndex) => (
                          <motion.circle
                            key={junctionIndex}
                            cx={junction.x}
                            cy={junction.y}
                            r={junctionIndex === 0 ? 2 : 1.6}
                            fill={accent}
                            stroke="#1E0A2E"
                            strokeWidth={1.5}
                            initial={{ opacity: 0, scale: 0 }}
                            whileInView={{ opacity: 0.86, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{
                              duration: 0.4,
                              delay:
                                0.48 + i * 0.06 + junctionIndex * 0.12,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        ))}

                        {/* Terminal: el trazo no acaba en un punto aislado,
                            sino en un pequeño rail que entra en la etiqueta. */}
                        <line
                          x1={ex}
                          y1={y}
                          x2={terminalEdge}
                          y2={y}
                          stroke={accent}
                          strokeOpacity={0.72}
                          strokeWidth={1}
                        />
                        <circle
                          cx={ex}
                          cy={y}
                          r={10}
                          fill={accent}
                          opacity={0.1}
                          filter={glowFilter}
                        />
                        <circle
                          cx={ex}
                          cy={y}
                          r={4.5}
                          fill="#1E0A2E"
                          stroke={accent}
                          strokeWidth={1.25}
                        />
                        <circle
                          cx={ex}
                          cy={y}
                          r={1.65}
                          fill="#FFF7FF"
                          filter={glowFilter}
                        />
                      </g>
                    );
                  })}
                </svg>
              )}

              {BRANCHES.map((b, i) => {
                const left = i < 3;
                const accent = left ? "#8CB8FF" : "#FFAA79";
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
                      filter: `drop-shadow(0 0 12px ${left ? "rgba(103,139,255,0.16)" : "rgba(255,126,73,0.14)"})`,
                    }}
                    className={`absolute w-40 ${left ? "text-right" : "text-left"}`}
                  >
                    <span
                      className="mb-1 block text-[9px] font-semibold tabular-nums tracking-[0.2em]"
                      style={{ color: accent, textShadow: `0 0 10px ${accent}` }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p
                      className="text-[15px] font-semibold text-white leading-snug tracking-[-0.015em]"
                      style={{
                        textShadow: `0 0 18px ${left ? "rgba(112,154,255,0.28)" : "rgba(255,142,82,0.24)"}`,
                      }}
                    >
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
                    {/* Mismas dos temperaturas que la presentación: 01–03 fríos,
                        04–06 cálidos. Así el color de cada rama no cambia al
                        cruzar de fase, solo se reacomoda a una sola columna. */}
                    <linearGradient id="branch-stroke-cool" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#AD74C3" stopOpacity="0" />
                      <stop offset="55%" stopColor="#9C8FE0" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#76A9FF" stopOpacity="1" />
                    </linearGradient>
                    <linearGradient id="branch-stroke-warm" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#AD74C3" stopOpacity="0" />
                      <stop offset="55%" stopColor="#D68FA0" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#FF9660" stopOpacity="1" />
                    </linearGradient>
                    <filter id="step-glow" x="-250%" y="-250%" width="600%" height="600%">
                      <feGaussianBlur stdDeviation="2.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  {BRANCHES.map((b, i) => {
                    const y = rowCy(i);
                    const isActive = i === active;
                    const left = i < 3;
                    const accent = left ? "#76A9FF" : "#FF9660";
                    const dx = (stepsEndX - stepsStartX) * 0.55;
                    const path = `M ${stepsStartX} ${cy} C ${stepsStartX + dx} ${cy}, ${stepsEndX - dx} ${y}, ${stepsEndX} ${y}`;
                    return (
                      <g key={b.label}>
                        <motion.path
                          d={path}
                          fill="none"
                          stroke={`url(#branch-stroke-${left ? "cool" : "warm"})`}
                          strokeLinecap="round"
                          filter={isActive ? "url(#step-glow)" : undefined}
                          animate={{
                            strokeWidth: isActive ? 2.4 : 1,
                            opacity: isActive ? 1 : 0.24,
                          }}
                          transition={{ duration: 0.45, ease: "easeOut" }}
                        />
                        {/* Puerto óptico: el mismo trío halo/anillo/núcleo que
                            usa la presentación, para que la etiqueta activa se
                            lea como el mismo tipo de terminal, no uno distinto. */}
                        <motion.circle
                          cx={stepsEndX}
                          cy={y}
                          r={10}
                          fill={accent}
                          animate={{ opacity: isActive ? 0.14 : 0 }}
                          transition={{ duration: 0.45 }}
                        />
                        <motion.circle
                          cx={stepsEndX}
                          cy={y}
                          r={4.5}
                          fill="#1E0A2E"
                          stroke={accent}
                          strokeWidth={1.25}
                          animate={{ opacity: isActive ? 1 : 0.32 }}
                          transition={{ duration: 0.45 }}
                        />
                        <motion.circle
                          cx={stepsEndX}
                          cy={y}
                          r={1.65}
                          fill="#FFF7FF"
                          filter={isActive ? "url(#step-glow)" : undefined}
                          animate={{ opacity: isActive ? 1 : 0.32 }}
                          transition={{ duration: 0.45 }}
                        />
                        {/* Pulso de energía sobre la rama activa: nace y muere
                            con isActive, así cada cambio de paso arranca un
                            viaje nuevo del cerebro hacia esa etiqueta. */}
                        {isActive && !reducedMotion && (
                          <circle r={3} fill="#F8EDFB" filter="url(#step-glow)">
                            <animateMotion path={path} dur="1.5s" repeatCount="indefinite" />
                          </circle>
                        )}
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
                  const accent = i < 3 ? "#76A9FF" : "#FF9660";
                  return (
                    <div
                      key={b.label}
                      className="flex flex-col justify-center min-h-0 overflow-hidden"
                    >
                      <div className="flex items-baseline gap-3">
                        <span
                          style={{
                            color: accent,
                            textShadow: isActive ? `0 0 10px ${accent}` : "none",
                          }}
                          className={`text-[11px] font-semibold tabular-nums tracking-[0.18em] transition-[opacity,text-shadow] duration-500 ${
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
              {BRANCHES.map((b, i) => {
                const accent = i < 3 ? "#76A9FF" : "#FF9660";
                return (
                  <div
                    key={b.label}
                    style={{ borderColor: `${accent}66` }}
                    className="border-l pl-4"
                  >
                    <div className="flex items-baseline gap-3">
                      <span
                        style={{ color: accent }}
                        className="text-[11px] font-semibold tabular-nums tracking-[0.18em]"
                      >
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
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
