import type { FaqKey } from "@/lib/faq";

/* Una figura por pregunta. Cada una dibuja lo que dice su respuesta. */
export type Height = (x: number, z: number, time: number) => number;

export type Figure = {
  key: FaqKey;
  shape: Height;
  /* Lo que se ve primero y después se corrige. */
  before?: Height;
  /* Se mueve un rato por su cuenta y otra vez al pasar el puntero. */
  alive?: boolean;
};

/* Parte del hueco que ocupa el paisaje. El resto es de la figura. */
export const LAND = 0.4;
/* La cumbre más alta que puede tener. Con el mismo techo para todas, el
   horizonte no se mueve al cambiar de pregunta. */
export const PEAK = 0.36;

const TURN = Math.PI * 2;
const bell = (distance: number) => Math.exp(-distance * distance);

export function ramp(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

const hill = (x: number, z: number, cx: number, cz: number, width: number, depth: number) =>
  Math.exp(-(((x - cx) / width) ** 2) - ((z - cz) / depth) ** 2);

/* Distancia a un tramo horizontal: da crestas de punta redonda. */
const along = (x: number, z: number, from: number, to: number, cz: number) =>
  Math.hypot(Math.max(from - x, 0, x - to), (z - cz) * 0.75);

/* Suelo apenas ondulado, para que ninguna figura flote sobre un plano. */
const ground: Height = (x, z) =>
  0.05 + 0.02 * Math.sin(TURN * (x * 0.42 + z * 0.5 + 0.1)) + 0.012 * Math.sin(TURN * (x * 0.9 - z * 0.8));

/* Baja al suelo por delante, para que el borde del paisaje no quede al aire. */
const shore = (z: number) => ramp(-0.04, 0.18, z);

/* Lomas distintas entre sí, por la variedad de proyectos. */
const KINDS = [
  [-1.05, 0.3, 0.13], [-0.62, 0.62, 0.2], [-0.3, 0.2, 0.12], [0.12, 0.58, 0.18],
  [0.42, 0.18, 0.13], [0.78, 0.6, 0.22], [1.15, 0.28, 0.14],
];

const shapes: Record<FaqKey, Height> = {
  projects: (x, z, t) => KINDS.reduce((sum, [cx, cz, top]) => sum + top * hill(x, z, cx, cz, 0.27, 0.24), ground(x, z, t)),

  /* Dos sistemas y el puente que los une. */
  existing: (x, z, t) => ground(x, z, t) + Math.max(
    0.2 * hill(x, z, -0.58, 0.42, 0.3, 0.26) + 0.17 * hill(x, z, 0.58, 0.42, 0.3, 0.26),
    0.09 * bell(along(x, z, -0.58, 0.58, 0.42) / 0.11),
  ),

  /* Sube con el alcance y sigue más allá del borde. */
  cost: (x, z, t) => ground(x, z, t) + 0.29 * ramp(-1.2, 1.15, x) ** 1.4 * bell((z - 0.5) / 0.42) * shore(z),

  /* Una entrega tras otra, sin un número fijo. */
  time: (x, z) => {
    const stages = Math.max(0, (x + 1.15) / 0.42);
    return 0.04 + 0.042 * Math.min(6, Math.floor(stages) + ramp(0.4, 1, stages % 1)) * shore(z);
  },

  /* La información, dentro de un muro. */
  privacy: (x, z, t) => {
    const away = Math.hypot(x, (z - 0.44) * 1.2);
    return ground(x, z, t) + 0.15 * bell((away - 0.62) / 0.13) + 0.07 * bell(away / 0.24);
  },

  /* La superficie, ya corregida, con las últimas ondas. */
  errors: (x, z, t) => {
    const away = Math.hypot(x, (z - 0.42) * 1.1);
    return 0.1 + 0.05 * Math.cos(away * 15) * Math.exp(-away * 1.5) + 0.4 * ground(x, z, t);
  },

  /* Lo que cambia con el uso. */
  support: (x, z, t) => 0.04 + shore(z) * (0.11
    + 0.075 * Math.sin(TURN * (x * 1.15 - z * 0.3 - t * 0.09)) * (0.78 + 0.22 * Math.cos(TURN * (z * 0.6 + t * 0.05)))),
};

/* El fallo, antes de corregirlo. */
const dent: Height = (x, z, t) =>
  0.12 + 0.6 * ground(x, z, t) - 0.2 * hill(x, z, 0, 0.42, 0.28, 0.24)
  + 0.04 * bell((Math.hypot(x, (z - 0.42) * 1.05) - 0.36) / 0.09);

export function figureOf(key: FaqKey): Figure {
  return { key, shape: shapes[key], before: key === "errors" ? dent : undefined, alive: key === "support" };
}
