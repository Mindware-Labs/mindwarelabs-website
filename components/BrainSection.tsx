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
import {
  anchorDirection,
  presentedDirection,
  serviceRotation,
} from "@/components/BrainModel";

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

/* Separación entre el borde interior de la tarjeta y el arranque de la fibra:
   la fibra nace de la barra de acento, no pegada al texto. */
const GAP = 12;

/* Radio de amarre en fracción del lado de la caja. No sale de la silueta sino
   de dónde cae de verdad la región encendida: replicando el casquete del shader
   sobre las 8.625 partículas, el centro visual de cada una de las seis regiones
   —ya presentada hacia su tarjeta— queda en 0.278 veces su dirección
   proyectada, y la superficie en esa misma dirección en 0.385. El terminal va
   en medio, así que llega al borde exterior de la región y el halo la cubre
   entera en vez de quedarse corto o pasarse de largo. */
const CORTEX_R = 0.33;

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
  const rim = brain.size * CORTEX_R;

  const start = {
    x: side === -1 ? card.x + card.w + GAP : card.x - GAP,
    y: card.y + card.h / 2,
  };

  /* El amarre ya no se deduce de dónde está la tarjeta: es el SITIO que esa
     disciplina ocupa en la corteza, proyectado en pantalla con el cerebro ya
     orientado hacia ella. La fibra termina exactamente donde el shader
     enciende el tejido y donde vive el marcador. Antes era un punto radial
     respecto a la tarjeta —geometría de la interfaz, no del cerebro— y por eso
     daba igual hacia dónde mirase el cerebro. */
  const dir = presentedDirection(index);
  const end = {
    x: brain.cx + dir.x * rim,
    y: brain.cy - dir.y * rim,
  };
  const span = Math.hypot(end.x - brain.cx, end.y - brain.cy) || 1;
  const normal = {
    x: (end.x - brain.cx) / span,
    y: (end.y - brain.cy) / span,
  };
  const angle = Math.atan2(normal.y, normal.x);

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

/* ─────────────────────────────────────────────────────────────────────────
   Orientación.

   El giro NO es una función del scroll. Es la orientación que presenta la
   disciplina activa, y por eso se queda quieta mientras lees una tarjeta y
   solo gira en el tramo entre dos. Antes el scroll se mapeaba linealmente a
   una vuelta completa: el cerebro giraba sin parar y acababa exactamente donde
   empezó, que es la definición de un movimiento que no dice nada.

   El tramo de giro ocupa la mitad central del capítulo. Con una rampa lineal
   el cerebro nunca se detiene y vuelve a leerse como decoración; con este
   mantener-y-girar cada disciplina tiene su pose y el movimiento tiene un
   principio y un final. */
const TURN_START = 0.3;
const TURN_END = 0.8;

function orientationAt(value: number, total: number) {
  if (total < 2) return serviceRotation(0);
  const chapter = Math.min(total - 1, Math.max(0, value * (total - 1)));
  const from = Math.min(total - 2, Math.floor(chapter));
  const f = chapter - from;
  const u = Math.min(1, Math.max(0, (f - TURN_START) / (TURN_END - TURN_START)));
  const eased = u * u * (3 - 2 * u);
  const a = serviceRotation(from);
  const b = serviceRotation(from + 1);
  return a + (b - a) * eased;
}

/* Los marcadores viven en el mismo radio que el amarre de las fibras, así que
   marcador y terminal caen en el mismo punto. */
const MARKER_R = CORTEX_R;

/* Marcador de región: no es un punto repartido por un anillo, es la PROYECCIÓN
   del sitio que esa disciplina ocupa en la corteza. Se mueve con el cerebro y
   se apaga cuando su región se va detrás — que es la única manera de que se
   note que el volumen tiene dos caras. */
function CortexMarker({
  index,
  rotation,
  active,
  label,
}: {
  index: number;
  rotation: MotionValue<number>;
  active: boolean;
  label: string;
}) {
  const dir = anchorDirection(index);
  const depth = useTransform(
    rotation,
    (t) => -dir.x * Math.sin(t) + dir.z * Math.cos(t),
  );
  /* Redondeo explícito y no cosmético: framer serializa estos valores con una
     precisión distinta en el render del servidor y en el del cliente, y React
     abortaba el parcheo del árbol con un aviso de hidratación
     (40.0355% frente a 40.03546676355296%). Fijando los decimales, las dos
     cadenas son idénticas. */
  const left = useTransform(rotation, (t) => {
    const x = dir.x * Math.cos(t) + dir.z * Math.sin(t);
    return `${(50 + x * MARKER_R * 100).toFixed(3)}%`;
  });
  const front = useTransform(depth, (z) =>
    Math.min(1, Math.max(0, (z + 0.35) / 0.9)),
  );
  const opacity = useTransform(front, (f) =>
    Number(((active ? 0.25 + 0.75 * f : 0.1 + 0.35 * f)).toFixed(3)),
  );
  const scale = useTransform(front, (f) => Number((0.62 + 0.38 * f).toFixed(3)));

  return (
    <motion.span
      aria-hidden
      title={label}
      style={{
        left,
        top: `${(50 - dir.y * MARKER_R * 100).toFixed(3)}%`,
        opacity,
        scale,
        backgroundColor: active ? ACCENTS[index] : "rgba(217,184,230,.55)",
        boxShadow: active ? `0 0 16px 5px ${ACCENTS[index]}80` : "none",
      }}
      className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[background-color,box-shadow] duration-500"
    />
  );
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

/* El pulso ya no sale del centro geométrico del cerebro, que no es ningún
   sitio: sale de la REGIÓN que se acaba de activar. Antes era un aro
   concéntrico que se expandía en cada cambio —el mismo gesto pasara lo que
   pasara—; ahora nace donde el tejido se enciende y donde llega la fibra. */
function BrainPulse({
  activeIndex,
  reducedMotion,
}: {
  activeIndex: number;
  reducedMotion: boolean;
}) {
  const dir = presentedDirection(activeIndex);
  return (
    <motion.span
      key={`brain-pulse-${activeIndex}`}
      aria-hidden
      initial={reducedMotion ? false : { opacity: 0.7, scale: 0.12 }}
      animate={{ opacity: 0, scale: reducedMotion ? 1 : 1.25 }}
      transition={{ duration: reducedMotion ? 0 : 0.95, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none absolute z-10 size-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full border"
      style={{
        left: `${(50 + dir.x * CORTEX_R * 100).toFixed(3)}%`,
        top: `${(50 - dir.y * CORTEX_R * 100).toFixed(3)}%`,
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
  /* La atenuación ya casi no la pone la opacidad, y es a propósito. Este valor
     multiplica al alfa del color del texto, así que el 0.38 original dejaba la
     descripción de una tarjeta lejana en un 17% de blanco efectivo: no
     atenuada, ilegible (medido, 2.56:1). Con el suelo en 0.80 la diferencia
     entre activa e inactiva la marcan el acento, la jerarquía tipográfica y la
     escala —que es la forma culta de hacerlo— y todo el texto se queda por
     encima del umbral: medido, 5.1:1 en el peor caso. */
  const opacity = useTransform(progress, input, [0.8, 0.9, 1, 0.9, 0.8]);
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
      /* El ordinal solo existe como número fantasma, que es decorativo y va
         oculto a la lectura: sin esta etiqueta la tarjeta perdería su posición
         en la serie al recorrerla con un lector de pantalla. */
      aria-label={`${String(index + 1).padStart(2, "0")}. ${service.title}`}
      className={`absolute z-20 w-[clamp(14rem,20vw,18rem)] will-change-transform ${
        side === "left" ? "left-0 text-right" : "right-0 text-left"
      }`}
    >
      <div
        /* El paso entre filas es el 34% del alto del escenario: en una ventana
           baja son ~185 px y la tarjeta no puede pasar de ahí. Por eso el
           bloque respira con la altura disponible en vez de llevar medidas
           fijas — medido, con las medidas de una pantalla alta las filas se
           solapaban 15 px a 1280×800. */
        className="relative isolate overflow-hidden rounded-[1.15rem] p-3 backdrop-blur-xl transition-[border-color,background-color] duration-500 [@media(min-height:880px)]:p-4"
        style={{
          /* Fondo con caída vertical propia en vez de un plano liso: la tarjeta
             recibe la luz por arriba, como el resto del sitio. */
          backgroundImage:
            "linear-gradient(168deg, rgba(38,15,54,0.86), rgba(17,6,26,0.90))",
          border: "1px solid",
          /* El borde del lado por el que entra la fibra toma el acento cuando
             la disciplina está activa: la tarjeta y su conexión son la misma
             pieza, no dos elementos que casualmente se tocan. */
          borderColor: active ? `${accent}38` : "rgba(255,255,255,0.09)",
        }}
      >
        {/* Filo superior: un píxel de luz que separa la tarjeta del fondo sin
            recurrir a una sombra, que a este tamaño ensucia. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-4 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${active ? accent : "rgba(255,255,255,0.28)"}, transparent)`,
            opacity: active ? 0.75 : 0.5,
          }}
        />

        <motion.span
          aria-hidden
          initial={false}
          animate={{ opacity: active ? 0.6 : 0, scale: active ? 1 : 0.92 }}
          transition={{ duration: reducedMotion ? 0 : 0.42 }}
          className="pointer-events-none absolute -inset-8 -z-10 blur-2xl"
          style={{
            background: `radial-gradient(circle at ${side === "left" ? "100%" : "0%"} 50%, ${accent}5c, transparent 66%)`,
          }}
        />

        {/* Índice fantasma: ancla editorial en la esquina exterior, detrás del
            texto. Da escala y jerarquía sin gastar ni una línea de contenido. */}
        <span
          aria-hidden
          className={`pointer-events-none absolute -top-1 -z-10 select-none font-mono text-[2.5rem] font-semibold leading-none tracking-tighter transition-colors duration-500 [@media(min-height:880px)]:text-[3.1rem] ${
            side === "left" ? "left-2" : "right-2"
          }`}
          style={{ color: active ? `${accent}1f` : "rgba(255,255,255,0.045)" }}
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        {/* Puerto: donde la fibra se enchufa. Va centrado en vertical porque es
            exactamente la altura a la que arranca el conector. */}
        <motion.span
          aria-hidden
          initial={false}
          animate={{ opacity: active ? 1 : 0, scaleY: active ? 1 : 0.25 }}
          transition={{ duration: reducedMotion ? 0 : 0.45, ease: EASE_OUT }}
          className={`absolute top-1/2 h-9 w-[2px] -translate-y-1/2 rounded-full ${
            side === "left" ? "right-0" : "left-0"
          }`}
          style={{
            background: `linear-gradient(180deg, transparent, ${accent}, transparent)`,
            boxShadow: `0 0 14px ${accent}`,
          }}
        />

        <div
          className={`flex items-center gap-2.5 ${
            side === "left" ? "flex-row-reverse" : "flex-row"
          }`}
        >
          <motion.span
            aria-hidden
            animate={{
              borderColor: active ? `${accent}66` : "rgba(255,255,255,0.10)",
              backgroundColor: active ? `${accent}14` : "rgba(255,255,255,0.03)",
            }}
            transition={{ duration: reducedMotion ? 0 : 0.4 }}
            className="grid size-8 shrink-0 place-items-center rounded-[0.6rem] border [@media(min-height:880px)]:size-9"
            style={{ color: active ? accent : "rgba(217,184,230,0.62)" }}
          >
            <Icon className="size-4" strokeWidth={1.6} />
          </motion.span>
          <p
            className="min-w-0 text-[0.6rem] font-semibold uppercase leading-[1.35] tracking-[0.15em] transition-colors duration-500"
            style={{ color: active ? accent : "rgba(217,184,230,0.58)" }}
          >
            {service.kicker}
          </p>
        </div>

        <h3
          className={`mt-2 text-[clamp(0.95rem,1.3vw,1.15rem)] font-semibold leading-[1.2] tracking-[-0.015em] transition-colors duration-500 [@media(min-height:880px)]:mt-3 ${
            active ? "text-white" : "text-white/78"
          }`}
        >
          {service.title}
        </h3>

        {/* Regla corta bajo el título, del lado del texto: cierra el bloque de
            cabecera y marca la alineación sin dibujar una caja dentro de otra. */}
        <span
          aria-hidden
          className={`mt-1.5 block h-px w-9 transition-opacity duration-500 [@media(min-height:880px)]:mt-2.5 ${
            side === "left" ? "ml-auto" : ""
          }`}
          style={{
            background: `linear-gradient(90deg, ${side === "left" ? "transparent" : accent}, ${side === "left" ? accent : "transparent"})`,
            opacity: active ? 0.85 : 0.28,
          }}
        />

        <p
          /* Tres líneas: es lo que miden las seis descripciones a este ancho.
              Con dos se recortaban las seis, y una tarjeta de capacidades que
              corta la frase a mitad no está terminada. */
          className={`mt-1.5 line-clamp-3 text-[0.72rem] leading-[1.42] transition-colors duration-500 [@media(min-height:880px)]:mt-2.5 [@media(min-height:880px)]:text-[0.74rem] [@media(min-height:880px)]:leading-[1.5] ${
            active ? "text-white/72" : "text-white/62"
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

  const desktopRotation = useTransform(desktopProgress, (value) =>
    reducedMotion ? serviceRotation(0) : orientationAt(value, services.length),
  );
  const mobileRotation = useTransform(mobileProgress, (value) =>
    reducedMotion ? serviceRotation(0) : orientationAt(value, services.length),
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
            {/* Cada mitad del titular en su propia línea: el corte no puede
                quedar a merced del ancho disponible, porque son dos
                afirmaciones —cuántas capacidades y que son una sola— y partir
                la segunda por la mitad deshace la frase. */}
            <h2 className="text-[clamp(1.8rem,3.1vw,2.8rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-white text-balance">
              <span className="block">{t.services.heading1}</span>
              <span className="block bg-gradient-to-r from-[#D9B8E6] via-[#AD74C3] to-[#C8F4FF] bg-clip-text text-transparent">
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
              {/* El anillo ya NO gira. Antes daba una vuelta completa con el
                  scroll y sus seis puntos estaban repartidos a intervalos
                  iguales, sin relación con nada: era un reloj decorativo. Ahora
                  es un marco quieto —el límite del sistema— y los puntos se han
                  ido a donde les corresponde, sobre el propio tejido. */}
              <div
                aria-hidden
                style={{ borderColor: `${ACCENTS[activeIndex]}35` }}
                className="absolute inset-[5%] rounded-full border transition-colors duration-500"
              />
              <div className="absolute inset-[13%] rounded-full border border-dashed border-white/[0.07]" />
              {services.map((service, index) => (
                <CortexMarker
                  key={service.title}
                  index={index}
                  rotation={desktopRotation}
                  active={activeIndex === index}
                  label={service.title}
                />
              ))}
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
                  /* Las tres filas arrancan en 0 / 33.5 / 67% del escenario. El reparto
                     anterior (2 / 36 / 70) dejaba a la última fila sin sitio en cuanto
                     la descripción pasó a caber entera: medido a 1280×800, se salía
                     13 px por debajo del escenario. */
                  style={{ top: `${Math.floor(index / 2) * 33.5}%` }}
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
              {services.map((service, index) => (
                <CortexMarker
                  key={service.title}
                  index={index}
                  rotation={mobileRotation}
                  active={activeIndex === index}
                  label={service.title}
                />
              ))}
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
