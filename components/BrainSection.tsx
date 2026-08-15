"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import dynamic from "next/dynamic";
import {
  Bot,
  Braces,
  ChevronLeft,
  ChevronRight,
  CloudCog,
  PanelsTopLeft,
  Route,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLang } from "@/components/LangProvider";

const BrainCanvas = dynamic(() => import("@/components/BrainCanvas"), {
  ssr: false,
  loading: () => null,
});

const ICONS: LucideIcon[] = [
  Braces,
  PanelsTopLeft,
  Route,
  Workflow,
  CloudCog,
  Bot,
];

/* Una firma lumínica por disciplina. El violeta sigue siendo la estructura de
   marca; los acentos solo aparecen cuando el sistema procesa un servicio. */
const ACCENTS = [
  "#C6A7FF",
  "#65D8FF",
  "#748BFF",
  "#FF6BD6",
  "#8F6BFF",
  "#C8F4FF",
] as const;

/* ─────────────────────────────────────────────────────────────────────────
   Haz sináptico: de la tarjeta a la corteza.

   Las fibras no son un trazado fijo. Se calculan a partir de la posición REAL
   —medida en píxeles del escenario— de cada tarjeta y del cerebro, así que
   siguen amarrando bien con cualquier alto de ventana. Antes eran seis curvas
   escritas a mano en un viewBox de 1000×500 estirado con
   preserveAspectRatio="none": la deformación las descolocaba y acababan
   cruzando por encima del cerebro en vez de tocarlo.
   ───────────────────────────────────────────────────────────────────────── */

/* Radio de amarre en fracción del lado de la caja del cerebro. El anillo de
   órbita vive en 0.45, pero la NUBE es más pequeña: medida sobre las 8.625
   partículas en 24 ángulos de giro, su silueta cae entre 0.337 y 0.407 en las
   seis direcciones de amarre. Con 0.345 el terminal muerde siempre la corteza
   —como mucho 4 px fuera en el giro más desfavorable— en lugar de quedarse
   flotando en el vacío que separa el anillo del tejido. */
const LAND = 0.345;

/* Separación entre el borde interior de la tarjeta y el arranque de la fibra:
   la fibra nace de la barra de acento, no pegada al texto. */
const GAP = 12;

/* El amarre es RADIAL respecto a la tarjeta —no un ángulo fijo—, y este
   pequeño desvío en grados abre el abanico para que las seis fibras no se
   amontonen en el ecuador. */
const SPLAY = [9, -9, 0, 0, -9, 9] as const;

/* Tiradores de la cúbica en fracción de la cuerda, acotados: la fibra sale
   horizontal de la tarjeta y entra perpendicular a la corteza. */
const BOW = 0.42;
const BOW_MIN = 26;
const BOW_MAX = 120;

/* Comba de rescate. Cuando la tangente de salida (horizontal, hacia dentro) y
   la de entrada (radial) quedan colineales, la cúbica sale RECTA y la fibra
   parece un cable tendido: le ocurre a la fila central, enfrentada al ecuador.
   La comba cae con la sexta potencia del alineamiento —las otras cuatro fibras
   ya se curvan solas y no la notan— y siempre tira hacia arriba, así las dos
   centrales salen simétricas en vez de descolgarse. */
const CURL = 0.12;
const CURL_FOCUS = 6;

/* Apertura del haz en su punto medio: dos filamentos hermanos que nacen y
   mueren en los mismos extremos leen como fascículo, no como cable. */
const SPREAD = 0.045;
const SPREAD_MAX = 7;

/* Arborización terminal: la fibra no choca contra la corteza, se ramifica
   dentro de ella y se apaga. */
const ARBOR_ANGLE = 27;
const ARBOR_LEN = 0.3;

const DEG = Math.PI / 180;

type Point = { x: number; y: number };
type Rect = Point & { w: number; h: number };
type Brain = { cx: number; cy: number; size: number };

type Connector = {
  core: string;
  strands: string[];
  arbor: string[];
  start: Point;
  end: Point;
  reach: number;
  bloom: number;
};

type StageGeometry = {
  width: number;
  height: number;
  brain: Brain;
  cards: Rect[];
};

const px = (n: number) => Math.round(n * 100) / 100;

function cubic(a: Point, b: Point, c: Point, d: Point) {
  return `M ${px(a.x)} ${px(a.y)} C ${px(b.x)} ${px(b.y)} ${px(c.x)} ${px(c.y)} ${px(d.x)} ${px(d.y)}`;
}

function buildConnector(card: Rect, brain: Brain, index: number): Connector {
  const side = index % 2 === 0 ? -1 : 1; // -1: tarjeta a la izquierda
  const rim = brain.size * LAND;

  const start = {
    x: side === -1 ? card.x + card.w + GAP : card.x - GAP,
    y: card.y + card.h / 2,
  };

  const angle =
    Math.atan2(start.y - brain.cy, start.x - brain.cx) + SPLAY[index] * DEG;
  const normal = { x: Math.cos(angle), y: Math.sin(angle) };
  const end = {
    x: brain.cx + rim * normal.x,
    y: brain.cy + rim * normal.y,
  };

  const chord = Math.hypot(end.x - start.x, end.y - start.y) || 1;
  const bow = Math.min(BOW_MAX, Math.max(BOW_MIN, chord * BOW));
  const ux = (end.x - start.x) / chord;
  const uy = (end.y - start.y) / chord;

  const align = Math.max(0, side * normal.x);
  const curl = chord * CURL * Math.pow(align, CURL_FOCUS);
  let curlX = -uy;
  let curlY = ux;
  if (curlY > 0) {
    curlX = -curlX;
    curlY = -curlY;
  }

  /* Sale horizontal de la tarjeta —continúa su barra de acento— y entra
     perpendicular a la corteza: la fibra se enchufa, no se apoya encima. */
  const h1 = {
    x: start.x - side * bow + curlX * curl,
    y: start.y + curlY * curl,
  };
  const h2 = {
    x: end.x + normal.x * bow + curlX * curl,
    y: end.y + normal.y * bow + curlY * curl,
  };

  const spread = Math.min(SPREAD_MAX, chord * SPREAD);
  const strands = [-1, 1].map((sign) =>
    cubic(
      start,
      { x: h1.x - uy * spread * sign, y: h1.y + ux * spread * sign },
      { x: h2.x - uy * spread * sign, y: h2.y + ux * spread * sign },
      end,
    ),
  );

  const reach = rim * ARBOR_LEN;
  const arbor = [-1, 0, 1].map((branch) => {
    const a = angle + Math.PI + branch * ARBOR_ANGLE * DEG;
    const len = reach * (branch === 0 ? 0.62 : 1);
    const tip = { x: end.x + len * Math.cos(a), y: end.y + len * Math.sin(a) };
    const ctrl = {
      x: end.x - normal.x * len * 0.55,
      y: end.y - normal.y * len * 0.55,
    };
    return `M ${px(end.x)} ${px(end.y)} Q ${px(ctrl.x)} ${px(ctrl.y)} ${px(tip.x)} ${px(tip.y)}`;
  });

  return {
    core: cubic(start, h1, h2, end),
    strands,
    arbor,
    start,
    end,
    reach,
    bloom: brain.size * 0.16,
  };
}

/* Posición de maquetación, sin transformaciones: las tarjetas llevan `scale` y
   `x` animados por scroll y getBoundingClientRect los incluiría, así que el
   amarre temblaría al desplazarse. La cadena de offsetParent no. */
function offsetWithin(node: HTMLElement, ancestor: HTMLElement): Rect {
  let x = 0;
  let y = 0;
  let current: HTMLElement | null = node;
  while (current && current !== ancestor) {
    x += current.offsetLeft;
    y += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  return { x, y, w: node.offsetWidth, h: node.offsetHeight };
}

function useStageGeometry(
  stageRef: React.RefObject<HTMLDivElement | null>,
  brainRef: React.RefObject<HTMLDivElement | null>,
  cardRefs: React.RefObject<(HTMLElement | null)[]>,
  total: number,
) {
  const [geometry, setGeometry] = useState<StageGeometry | null>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const brainBox = brainRef.current;
    if (!stage || !brainBox) return;

    const read = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const cards = cardRefs.current;
      /* En móvil el escenario está oculto (display:none) y todo mide 0. */
      if (width < 1 || height < 1 || cards.length < total) return;

      /* La caja del cerebro solo lleva una traslación estática, así que su
         rectángulo sí es fiable —y es la única forma de leer el -translate-y. */
      const stageBox = stage.getBoundingClientRect();
      const box = brainBox.getBoundingClientRect();
      const measured: Rect[] = [];
      for (let i = 0; i < total; i++) {
        const node = cards[i];
        if (!node) return;
        measured.push(offsetWithin(node, stage));
      }

      setGeometry((current) => {
        const next: StageGeometry = {
          width,
          height,
          brain: {
            cx: box.x - stageBox.x + box.width / 2,
            cy: box.y - stageBox.y + box.height / 2,
            size: box.width,
          },
          cards: measured,
        };
        return JSON.stringify(current) === JSON.stringify(next) ? current : next;
      });
    };

    read();
    const observer = new ResizeObserver(read);
    observer.observe(stage);
    observer.observe(brainBox);
    cardRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, [brainRef, cardRefs, stageRef, total]);

  return geometry;
}

type Service = {
  title: string;
  kicker: string;
  problem: string;
  solution: string;
};

function useDesktopStage() {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1280px)");
    const sync = () => setIsDesktop(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return isDesktop;
}

function serviceWindow(index: number, total: number) {
  const center = index / (total - 1);
  const half = 0.092;
  return [
    center - half * 2,
    center - half,
    center,
    center + half,
    center + half * 2,
  ];
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function NeuralConnectorLayer({
  geometry,
  activeIndex,
  reducedMotion,
}: {
  geometry: StageGeometry;
  activeIndex: number;
  reducedMotion: boolean;
}) {
  /* Los degradados van en coordenadas de usuario —de la tarjeta a la corteza—,
     así que el id tiene que ser único por instancia montada. */
  const uid = useId().replace(/:/g, "");
  const connectors = useMemo(
    () =>
      geometry.cards.map((card, index) =>
        buildConnector(card, geometry.brain, index),
      ),
    [geometry],
  );

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${px(geometry.width)} ${px(geometry.height)}`}
      /* Sin mix-blend-mode: el contenedor `relative z-10` de la sección ya
         aísla el grupo de mezcla, así que un `screen` aquí no llegaría a ver
         los degradados del fondo y sería puro adorno muerto. El resplandor lo
         dan tres trazos apilados, que sí se componen igual en cualquier caso. */
      className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible"
    >
      <defs>
        {connectors.map((conn, index) => {
          const accent = ACCENTS[index];
          return (
            <Fragment key={index}>
              {/* Blanco al salir de la tarjeta, acento en el trayecto y
                  disolución al entrar en el tejido: la fibra no termina en un
                  tope, se apaga dentro de la corteza. */}
              <linearGradient
                id={`${uid}-fiber-${index}`}
                gradientUnits="userSpaceOnUse"
                x1={conn.start.x}
                y1={conn.start.y}
                x2={conn.end.x}
                y2={conn.end.y}
              >
                <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="0.2" stopColor={accent} />
                <stop offset="0.72" stopColor={accent} stopOpacity="0.6" />
                <stop offset="1" stopColor={accent} stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id={`${uid}-signal-${index}`}
                gradientUnits="userSpaceOnUse"
                x1={conn.start.x}
                y1={conn.start.y}
                x2={conn.end.x}
                y2={conn.end.y}
              >
                <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="0.16" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="0.74" stopColor="#FFFFFF" stopOpacity="0.8" />
                <stop offset="1" stopColor={accent} stopOpacity="0" />
              </linearGradient>
              <radialGradient
                id={`${uid}-arbor-${index}`}
                gradientUnits="userSpaceOnUse"
                cx={conn.end.x}
                cy={conn.end.y}
                r={conn.reach}
              >
                <stop offset="0" stopColor={accent} stopOpacity="0.62" />
                <stop offset="1" stopColor={accent} stopOpacity="0" />
              </radialGradient>
              <radialGradient
                id={`${uid}-bloom-${index}`}
                gradientUnits="userSpaceOnUse"
                cx={conn.end.x}
                cy={conn.end.y}
                r={conn.bloom}
              >
                <stop offset="0" stopColor={accent} stopOpacity="0.42" />
                <stop offset="0.4" stopColor={accent} stopOpacity="0.12" />
                <stop offset="1" stopColor={accent} stopOpacity="0" />
              </radialGradient>
            </Fragment>
          );
        })}
      </defs>

      {/* Fibras en reposo: el sistema se lee cableado aunque solo una
          disciplina esté activa. */}
      {connectors.map((conn, index) => (
        <path
          key={`idle-${index}`}
          d={conn.core}
          fill="none"
          stroke={`url(#${uid}-fiber-${index})`}
          strokeWidth="1"
          opacity={activeIndex === index ? 0 : 0.16}
          className="transition-opacity duration-500"
        />
      ))}

      {connectors.map((conn, index) => {
        const active = activeIndex === index;
        const accent = ACCENTS[index];
        const fiber = `url(#${uid}-fiber-${index})`;
        const draw = {
          duration: reducedMotion ? 0 : 0.62,
          ease: EASE_OUT,
        };

        return (
          <motion.g
            key={`fiber-${index}`}
            initial={false}
            animate={{ opacity: active ? 1 : 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.34 }}
          >
            {/* La corteza se enciende donde aterriza la fibra. */}
            <motion.circle
              cx={conn.end.x}
              cy={conn.end.y}
              r={conn.bloom}
              fill={`url(#${uid}-bloom-${index})`}
              initial={false}
              animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.6 }}
              transition={{ duration: reducedMotion ? 0 : 0.7, ease: EASE_OUT }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            />

            {/* Arborización: tres ramas que se apagan dentro del tejido. */}
            {conn.arbor.map((branch, k) => (
              <motion.path
                key={k}
                d={branch}
                fill="none"
                stroke={`url(#${uid}-arbor-${index})`}
                strokeWidth="1.05"
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: active ? 1 : 0 }}
                transition={{
                  ...draw,
                  delay: reducedMotion || !active ? 0 : 0.3 + k * 0.05,
                }}
              />
            ))}

            {/* Filamentos hermanos: el haz tiene grosor, no es un cable. */}
            {conn.strands.map((strand, k) => (
              <motion.path
                key={k}
                d={strand}
                fill="none"
                stroke={fiber}
                strokeWidth="0.9"
                opacity={0.34}
                initial={false}
                animate={{ pathLength: active ? 1 : 0 }}
                transition={{ ...draw, delay: reducedMotion ? 0 : 0.06 }}
              />
            ))}

            {/* Halo + núcleo. Tres trazos apilados en vez de un filtro de
                desenfoque: mismo resplandor, sin coste de rasterizado. */}
            <motion.path
              d={conn.core}
              fill="none"
              stroke={fiber}
              strokeWidth="7"
              strokeLinecap="round"
              opacity={0.09}
              initial={false}
              animate={{ pathLength: active ? 1 : 0 }}
              transition={draw}
            />
            <motion.path
              d={conn.core}
              fill="none"
              stroke={fiber}
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity={0.16}
              initial={false}
              animate={{ pathLength: active ? 1 : 0 }}
              transition={draw}
            />
            <motion.path
              d={conn.core}
              fill="none"
              stroke={fiber}
              strokeWidth="1.6"
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: active ? 1 : 0 }}
              transition={draw}
            />

            {/* Señales viajeras: pathLength=1 normaliza el guion, así el pulso
                mide lo mismo en una fibra corta que en una larga. */}
            {[0, 1].map((k) => (
              <motion.path
                key={k}
                d={conn.core}
                pathLength={1}
                fill="none"
                stroke={`url(#${uid}-signal-${index})`}
                strokeWidth={1.5 - k * 0.35}
                strokeLinecap="round"
                strokeDasharray="0.055 0.945"
                initial={false}
                animate={{
                  strokeDashoffset: active && !reducedMotion ? [0, -1] : 0,
                  opacity: active && !reducedMotion ? 1 : 0,
                }}
                transition={{
                  /* El bucle infinito solo se arma en la fibra activa: si no,
                     las otras diez seguirían repitiendo una animación hacia su
                     propio valor para siempre. */
                  strokeDashoffset:
                    active && !reducedMotion
                      ? {
                          duration: 2.3 + k * 0.7,
                          ease: "linear",
                          repeat: Infinity,
                          delay: k * 1.1,
                        }
                      : { duration: 0 },
                  opacity: { duration: 0.3, delay: active ? 0.25 : 0 },
                }}
              />
            ))}

            {/* Sinapsis en la corteza. */}
            <motion.g
              initial={false}
              animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.4 }}
              transition={{
                duration: reducedMotion ? 0 : 0.5,
                delay: reducedMotion || !active ? 0 : 0.34,
                ease: EASE_OUT,
              }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            >
              <circle
                cx={conn.end.x}
                cy={conn.end.y}
                r="6"
                fill="none"
                stroke={accent}
                strokeWidth="1.1"
                opacity="0.8"
              />
              <circle cx={conn.end.x} cy={conn.end.y} r="2.4" fill="#FFFFFF" />
            </motion.g>

            {/* Emisor: continúa la barra de acento de la tarjeta. */}
            <circle cx={conn.start.x} cy={conn.start.y} r="6.5" fill={accent} opacity="0.16" />
            <circle cx={conn.start.x} cy={conn.start.y} r="2.1" fill="#FFFFFF" opacity="0.9" />
          </motion.g>
        );
      })}
    </svg>
  );
}

function BrainPulse({
  activeIndex,
  reducedMotion,
}: {
  activeIndex: number;
  reducedMotion: boolean;
}) {
  return (
    <motion.span
      key={`brain-pulse-${activeIndex}`}
      aria-hidden
      initial={reducedMotion ? false : { opacity: 0.72, scale: 0.18 }}
      animate={{ opacity: 0, scale: reducedMotion ? 1 : 1.42 }}
      transition={{ duration: reducedMotion ? 0 : 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none absolute inset-[27%] z-10 rounded-full border"
      style={{
        borderColor: ACCENTS[activeIndex],
        boxShadow: `0 0 48px ${ACCENTS[activeIndex]}35`,
      }}
    />
  );
}

function DesktopServiceNode({
  service,
  index,
  total,
  progress,
  active,
  reducedMotion,
  nodeRef,
}: {
  service: Service;
  index: number;
  total: number;
  progress: MotionValue<number>;
  active: boolean;
  reducedMotion: boolean;
  nodeRef: (node: HTMLElement | null) => void;
}) {
  const side = index % 2 === 0 ? "left" : "right";
  const Icon = ICONS[index];
  const accent = ACCENTS[index];
  const input = serviceWindow(index, total);
  const opacity = useTransform(progress, input, [0.38, 0.56, 1, 0.56, 0.38]);
  const scale = useTransform(
    progress,
    input,
    reducedMotion ? [1, 1, 1, 1, 1] : [0.965, 0.985, 1, 0.985, 0.965],
  );
  const x = useTransform(
    progress,
    input,
    reducedMotion
      ? [0, 0, 0, 0, 0]
      : side === "left"
        ? [-12, -6, 0, -6, -12]
        : [12, 6, 0, 6, 12],
  );

  return (
    <motion.article
      ref={nodeRef}
      style={{ opacity, scale, x }}
      aria-current={active ? "step" : undefined}
      aria-label={`${String(index + 1).padStart(2, "0")}. ${service.title}`}
      /* Pegadas al borde del escenario: con el sangrado anterior las tarjetas
         de la fila central invadían el anillo del cerebro y no quedaba hueco
         donde dibujar la fibra. */
      className={`absolute z-20 w-[clamp(13.5rem,20vw,17.5rem)] will-change-transform ${
        side === "left" ? "left-0 text-right" : "right-0 text-left"
      }`}
    >
      <div className="relative isolate overflow-hidden rounded-2xl border border-white/[0.12] bg-[#15061f]/78 p-3.5 backdrop-blur-xl">
        <motion.span
          aria-hidden
          initial={false}
          animate={{ opacity: active ? 0.72 : 0, scale: active ? 1 : 0.94 }}
          transition={{ duration: reducedMotion ? 0 : 0.42 }}
          className="pointer-events-none absolute -inset-6 -z-10 blur-2xl"
          style={{
            background: `radial-gradient(circle at ${side === "left" ? "100%" : "0%"} 50%, ${accent}66, transparent 68%)`,
          }}
        />
        <motion.span
          aria-hidden
          initial={false}
          animate={{ opacity: active ? 1 : 0, scaleX: active ? 1 : 0.08 }}
          transition={{ duration: reducedMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute inset-y-0 w-px origin-center ${
            side === "left" ? "right-0" : "left-0"
          }`}
          style={{
            background: `linear-gradient(180deg, transparent, ${accent}, transparent)`,
            boxShadow: `0 0 18px ${accent}`,
          }}
        />

        <div
          className={`flex items-center gap-2.5 ${
            side === "left" ? "justify-end" : "justify-start"
          }`}
        >
          {side === "right" && (
            <motion.span
              animate={{ rotate: active && !reducedMotion ? -6 : 0 }}
              className="grid size-8 shrink-0 place-items-center rounded-lg border bg-white/[0.035]"
              style={{ borderColor: `${accent}45`, color: accent }}
            >
              <Icon className="size-3.5" strokeWidth={1.7} aria-hidden />
            </motion.span>
          )}
          <p
            className="text-[0.57rem] font-semibold uppercase leading-tight tracking-[0.14em]"
            style={{ color: active ? accent : "rgba(217,184,230,0.62)" }}
          >
            {service.kicker}
          </p>
          <span className="font-mono text-[0.625rem] tracking-[0.18em] text-white/38">
            {String(index + 1).padStart(2, "0")}
          </span>
          {side === "left" && (
            <motion.span
              animate={{ rotate: active && !reducedMotion ? 6 : 0 }}
              className="grid size-8 shrink-0 place-items-center rounded-lg border bg-white/[0.035]"
              style={{ borderColor: `${accent}45`, color: accent }}
            >
              <Icon className="size-3.5" strokeWidth={1.7} aria-hidden />
            </motion.span>
          )}
        </div>
        <h3
          className={`mt-2 text-[clamp(0.95rem,1.25vw,1.05rem)] font-semibold leading-tight transition-colors duration-300 ${
            active ? "text-white" : "text-white/72"
          }`}
        >
          {service.title}
        </h3>
        <p
          className={`mt-1.5 line-clamp-2 text-[0.7rem] leading-relaxed transition-colors duration-300 ${
            active ? "text-white/64" : "text-white/42"
          }`}
        >
          {service.solution}
        </p>
      </div>
    </motion.article>
  );
}

function MobileServiceCarousel({
  services,
  activeIndex,
  onSelect,
  reducedMotion,
  previousLabel,
  nextLabel,
  selectLabel,
  hint,
}: {
  services: Service[];
  activeIndex: number;
  onSelect: (index: number) => void;
  reducedMotion: boolean;
  previousLabel: string;
  nextLabel: string;
  selectLabel: string;
  hint: string;
}) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);

  const scrollToIndex = useCallback(
    (index: number) => {
      const carousel = carouselRef.current;
      const card = carousel?.children[index] as HTMLElement | undefined;
      if (!carousel || !card) return;
      carousel.scrollTo({
        left: card.offsetLeft - (carousel.clientWidth - card.offsetWidth) / 2,
        behavior: reducedMotion ? "auto" : "smooth",
      });
      onSelect(index);
    },
    [onSelect, reducedMotion],
  );

  const syncNearestCard = useCallback(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const center = carousel.scrollLeft + carousel.clientWidth / 2;
    let closest = 0;
    let distance = Infinity;
    Array.from(carousel.children).forEach((child, index) => {
      const card = child as HTMLElement;
      const nextDistance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
      if (nextDistance < distance) {
        closest = index;
        distance = nextDistance;
      }
    });
    onSelect(closest);
  }, [onSelect]);

  const onScroll = () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(syncNearestCard);
  };

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  return (
    <div className="mt-2">
      <div className="mb-4 flex items-center justify-between gap-4 px-1">
        <p className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-white/40">
          {hint}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={previousLabel}
            disabled={activeIndex === 0}
            onClick={() => scrollToIndex(Math.max(0, activeIndex - 1))}
            className="grid size-11 place-items-center rounded-full border border-white/14 bg-white/[0.04] text-white transition-[opacity,transform] disabled:opacity-25 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A7FF]"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={nextLabel}
            disabled={activeIndex === services.length - 1}
            onClick={() => scrollToIndex(Math.min(services.length - 1, activeIndex + 1))}
            className="grid size-11 place-items-center rounded-full border border-white/14 bg-white/[0.04] text-white transition-[opacity,transform] disabled:opacity-25 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A7FF]"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label={selectLabel}
        className="mb-4 flex items-center justify-center gap-1.5"
      >
        {services.map((service, index) => (
          <button
            key={service.title}
            id={`service-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={activeIndex === index}
            aria-controls={`service-panel-${index}`}
            aria-label={`${selectLabel}: ${service.title}`}
            onClick={() => scrollToIndex(index)}
            className="group grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A7FF]"
          >
            <span
              className="h-1.5 w-6 rounded-full transition-[transform,background-color] duration-300"
              style={{
                transform: `scaleX(${activeIndex === index ? 1 : 0.25})`,
                backgroundColor:
                  activeIndex === index ? ACCENTS[index] : "rgba(255,255,255,.22)",
                boxShadow:
                  activeIndex === index ? `0 0 14px ${ACCENTS[index]}` : "none",
              }}
            />
          </button>
        ))}
      </div>

      <div
        ref={carouselRef}
        onScroll={onScroll}
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {services.map((service, index) => {
          const Icon = ICONS[index];
          const active = activeIndex === index;
          const accent = ACCENTS[index];
          return (
            <motion.article
              key={service.title}
              id={`service-panel-${index}`}
              role="tabpanel"
              aria-labelledby={`service-tab-${index}`}
              animate={{ opacity: active ? 1 : 0.5, scale: active ? 1 : 0.965 }}
              transition={{ duration: reducedMotion ? 0 : 0.28 }}
              className="relative w-[84vw] max-w-[21rem] shrink-0 snap-center overflow-hidden rounded-3xl border border-white/[0.14] bg-[#180722]/92 p-5 shadow-[0_24px_70px_rgba(5,0,10,0.34)]"
            >
              <motion.span
                aria-hidden
                animate={{ opacity: active ? 0.52 : 0 }}
                className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full blur-3xl"
                style={{ backgroundColor: accent }}
              />
              <div className="relative flex items-center justify-between">
                <motion.span
                  animate={{ rotate: active && !reducedMotion ? 7 : 0 }}
                  className="grid size-10 place-items-center rounded-xl border bg-white/[0.04]"
                  style={{ borderColor: `${accent}55`, color: accent }}
                >
                  <Icon className="size-[1.125rem]" strokeWidth={1.7} aria-hidden />
                </motion.span>
                <span className="font-mono text-[0.625rem] tracking-[0.2em] text-white/42">
                  {String(index + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
                </span>
              </div>
              <p
                className="relative mt-5 text-[0.625rem] font-semibold uppercase tracking-[0.16em]"
                style={{ color: accent }}
              >
                {service.kicker}
              </p>
              <h3 className="relative mt-1.5 text-xl font-semibold leading-tight text-white">
                {service.title}
              </h3>
              <p className="relative mt-3 text-sm leading-relaxed text-white/62">
                {service.solution}
              </p>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}

export default function BrainSection() {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const brainRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const reducedMotion = useReducedMotion() ?? false;
  const isDesktop = useDesktopStage();
  const { t } = useLang();
  const services = t.services.items;
  const [activeIndex, setActiveIndex] = useState(0);
  const geometry = useStageGeometry(
    stageRef,
    brainRef,
    cardRefs,
    services.length,
  );

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const desktopProgress = useSpring(scrollYProgress, {
    stiffness: 82,
    damping: 28,
    mass: 0.7,
    restDelta: 0.001,
  });

  const mobileTarget = useMotionValue(0);
  const mobileProgress = useSpring(mobileTarget, {
    stiffness: 150,
    damping: 24,
    mass: 0.65,
  });

  const desktopRotation = useTransform(
    desktopProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [-0.25, Math.PI * 2 - 0.25],
  );
  const mobileRotation = useTransform(
    mobileProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [-0.25, Math.PI * 2 - 0.25],
  );
  const orbitRotation = useTransform(
    desktopProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [-12, 348],
  );
  const progressScale = useTransform(desktopProgress, [0, 1], [0.02, 1]);

  useMotionValueEvent(desktopProgress, "change", (value) => {
    if (!isDesktop) return;
    const next = Math.min(
      services.length - 1,
      Math.max(0, Math.round(value * (services.length - 1))),
    );
    setActiveIndex((current) => (current === next ? current : next));
  });

  const selectMobileService = useCallback(
    (index: number) => {
      setActiveIndex((current) => (current === index ? current : index));
      mobileTarget.set(index / (services.length - 1));
    },
    [mobileTarget, services.length],
  );

  return (
    <section
      id="vertientes"
      ref={ref}
      data-navbar-theme="dark"
      className="relative bg-[#0d0214] xl:h-[650svh]"
    >
      <div className="relative overflow-clip xl:sticky xl:top-0 xl:h-[100svh]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 38% 58% at 50% 52%, rgba(173,116,195,0.17), transparent 72%), radial-gradient(ellipse 30% 50% at 27% 58%, rgba(70,104,255,0.08), transparent 74%), radial-gradient(ellipse 30% 50% at 73% 48%, rgba(255,112,177,0.065), transparent 74%), linear-gradient(180deg, #190725 0%, #0d0214 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.042]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
            backgroundSize: "38px 38px",
            maskImage:
              "radial-gradient(ellipse 82% 76% at 50% 50%, black 28%, transparent 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.025] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.92' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.7'/%3E%3C/svg%3E\")",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 pt-20 sm:px-6 xl:flex xl:h-full xl:flex-col xl:justify-center xl:py-10">
          <header className="mx-auto max-w-2xl text-center xl:shrink-0">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#AD74C3]" />
              <span className="text-[0.625rem] font-bold uppercase tracking-[0.22em] text-[#D9B8E6]">
                {t.services.eyebrow}
              </span>
              <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#AD74C3]" />
            </div>
            <h2 className="mt-4 text-[clamp(1.8rem,3.1vw,2.8rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-white">
              {t.services.heading1}{" "}
              <span className="bg-gradient-to-r from-[#D9B8E6] via-[#AD74C3] to-[#C8F4FF] bg-clip-text text-transparent">
                {t.services.heading2}
              </span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/48 sm:text-[0.9375rem]">
              {t.services.sub}
            </p>
          </header>

          <div ref={stageRef} className="relative mt-5 hidden min-h-0 flex-1 xl:block">
            {geometry && (
              <NeuralConnectorLayer
                geometry={geometry}
                activeIndex={activeIndex}
                reducedMotion={reducedMotion}
              />
            )}

            <div
              ref={brainRef}
              className="absolute inset-x-0 top-1/2 z-10 mx-auto aspect-square h-[min(60svh,36rem)] -translate-y-1/2"
            >
              <motion.div
                aria-hidden
                style={{ rotate: orbitRotation, borderColor: `${ACCENTS[activeIndex]}35` }}
                className="absolute inset-[5%] rounded-full border transition-colors duration-500"
              >
                {services.map((service, index) => {
                  const angle = (index / services.length) * Math.PI * 2 - Math.PI / 2;
                  return (
                    <span
                      key={service.title}
                      className="absolute size-1.5 rounded-full transition-[background-color,box-shadow,transform] duration-500"
                      style={{
                        left: `${50 + 50 * Math.cos(angle)}%`,
                        top: `${50 + 50 * Math.sin(angle)}%`,
                        transform: `translate(-50%, -50%) scale(${activeIndex === index ? 1.45 : 1})`,
                        backgroundColor:
                          activeIndex === index ? ACCENTS[index] : "rgba(173,116,195,.42)",
                        boxShadow:
                          activeIndex === index ? `0 0 16px 5px ${ACCENTS[index]}99` : "none",
                      }}
                    />
                  );
                })}
              </motion.div>
              <div className="absolute inset-[13%] rounded-full border border-dashed border-white/[0.07]" />
              <BrainPulse activeIndex={activeIndex} reducedMotion={reducedMotion} />
              {isDesktop === true && (
                <BrainCanvas
                  scrollRotation={desktopRotation}
                  scrollProgress={desktopProgress}
                />
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-[4%] flex items-center justify-center gap-2">
                <span
                  className="font-mono text-[0.625rem] tracking-[0.16em] transition-colors duration-500"
                  style={{ color: ACCENTS[activeIndex] }}
                >
                  {String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span className="h-px w-12 bg-white/16" />
                <span className="font-mono text-[0.625rem] tracking-[0.16em] text-white/24">
                  {String(services.length).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div className="absolute inset-0">
              {services.map((service, index) => (
                <div
                  key={service.title}
                  className="absolute inset-x-0"
                  style={{ top: `${2 + Math.floor(index / 2) * 34}%` }}
                >
                  <DesktopServiceNode
                    service={service}
                    index={index}
                    total={services.length}
                    progress={desktopProgress}
                    active={activeIndex === index}
                    reducedMotion={reducedMotion}
                    nodeRef={(node) => {
                      cardRefs.current[index] = node;
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="absolute bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-3">
              <span className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/34">
                {t.services.scrollHint}
              </span>
              <span className="relative h-px w-20 overflow-hidden bg-white/10">
                <motion.span
                  style={{
                    scaleX: progressScale,
                    backgroundColor: ACCENTS[activeIndex],
                  }}
                  className="absolute inset-0 origin-left transition-colors duration-500"
                />
              </span>
            </div>
          </div>

          <div className="relative mt-7 xl:hidden">
            <div className="relative mx-auto aspect-square w-full max-w-[22rem]">
              <motion.div
                aria-hidden
                animate={{ borderColor: `${ACCENTS[activeIndex]}42` }}
                className="absolute inset-[6%] rounded-full border"
              />
              <div className="absolute inset-[14%] rounded-full border border-dashed border-white/[0.07]" />
              <BrainPulse activeIndex={activeIndex} reducedMotion={reducedMotion} />
              {isDesktop === false && (
                <BrainCanvas
                  scrollRotation={mobileRotation}
                  scrollProgress={mobileProgress}
                />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-[6%] flex justify-center">
                <span
                  className="rounded-full border bg-[#13051d]/70 px-3 py-1 font-mono text-[0.625rem] tracking-[0.16em] backdrop-blur-md"
                  style={{ borderColor: `${ACCENTS[activeIndex]}40`, color: ACCENTS[activeIndex] }}
                >
                  {String(activeIndex + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
                </span>
              </div>
            </div>

            <MobileServiceCarousel
              services={services}
              activeIndex={activeIndex}
              onSelect={selectMobileService}
              reducedMotion={reducedMotion}
              previousLabel={t.services.previousLabel}
              nextLabel={t.services.nextLabel}
              selectLabel={t.services.selectLabel}
              hint={t.services.mobileHint}
            />
          </div>

          <p className="sr-only" aria-live="polite">
            {t.services.activeLabel}: {services[activeIndex].title}
          </p>
        </div>
      </div>
    </section>
  );
}
