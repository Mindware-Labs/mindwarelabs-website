import { EYE } from "../../../faq/relief/figures/stipple";
import type { Station } from "./fiber";

/* Una cinta de nueve hilos por lado. Nacen detrás del sobre, trazan
   una onda y convergen antes del botón. El otro lado es su reflejo. */

export const FIBERS = 9;
const MIDDLE = (FIBERS - 1) / 2;
/* Media anchura del hueco y media altura de las puntas. */
const HALF_GAP = 68;
const TALL = 40;
/* Lo que las puntas se adelantan o se retrasan. */
const DEEP = 16;

/* Radio del filamento central: es el hilo que llega al botón. */
const CORE = 2.3;
/* Lo que el hilo entra bajo el botón. */
const SINK = 12;

export const ramp = (from: number, to: number, value: number) => {
  const part = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return part * part * (3 - 2 * part);
};
/* Sin cambio brusco de curvatura en los extremos. */
const glide = (part: number) => part ** 3 * (part * (6 * part - 15) + 10);

/* Puesto de cada fibra, de −4 a 4. Las pares van delante y las impares, detrás. */
const rank = (fiber: number) => fiber - MIDDLE;
const front = (fiber: number) => rank(fiber) % 2 ? -1 : Math.sign(Math.abs(rank(fiber)));

/* Una punta. La cámara acerca lo que está delante: se compensa, y así todas se
   ven a la misma distancia unas de otras y del centro. */
export function tipOf(fiber: number) {
  const high = rank(fiber) / MIDDLE;
  const z = front(fiber) * DEEP * Math.sqrt(1 - 0.86 * high * high);
  const seen = (EYE - z) / EYE;
  return { x: HALF_GAP * seen, y: high * TALL * seen, z };
}

/* Las ocho terminan dentro de la central, un poco antes unas que otras. Solo
   ella sigue hasta el botón. */
export const lengthOf = (fiber: number, reach: number) =>
  rank(fiber) ? reach * (0.95 - 0.03 * Math.abs(rank(fiber))) - HALF_GAP : reach + SINK - HALF_GAP;

/* La unión con el botón: un arco tangente al hilo y al extremo redondo, de
   radio `cap`. Pasado el punto de contacto queda debajo de él. Con radio 0 no
   hay unión: el hilo sale por el borde de la ventana. */
const ARC = 15;
/* Lo que sobresalen los granos, que ahí son mayores. */
const PROUD = 1.1;
function hornOf(cap: number) {
  if (!cap) return () => 0;
  const wide = cap - PROUD + ARC;
  const start = cap - Math.sqrt(wide ** 2 - (CORE + ARC) ** 2);
  const touch = (cap - start) * ARC / wide;
  return (away: number) => ARC - Math.sqrt(ARC ** 2 - Math.min(touch, Math.max(0, away - start)) ** 2);
}

/* La altura y la fase varían de una fibra a otra. La envolvente acaba
   horizontal en ambos extremos, también cuando el lienzo es estrecho. */
export function fiberOf(fiber: number, reach: number, cap: number): (at: number) => Station {
  const tip = tipOf(fiber);
  const middle = !rank(fiber);
  const horn = hornOf(cap);
  const width = Math.min(260, reach * 0.79) - tip.x;
  return (at) => {
    const x = tip.x + at;
    const t = Math.min(1, at / width);
    const spread = 1 - glide(t);
    const wave = Math.sin(t * Math.PI) ** 2 * Math.sin(1.62 * Math.PI * t + rank(fiber) * 0.27);
    /* En la onda se ve una sola hilera de puntos. Más adelante el hilo
       central gana cuerpo y se abre al llegar a la superficie del botón. */
    const radius = middle ? CORE * ramp(0.76 * width, width, at) + horn(x - reach) : 0;
    return { x, y: tip.y * spread + 46 * wave, z: tip.z * spread, radius };
  };
}
