/* La forma que toma la fibra cuando una pregunta tira de ella: dos labios que
   salen de la fibra y se afilan hasta quedar en un hilo, sin esquinas. */

/* Lo que ocupa cada labio sobre la fibra y lo que se alarga, en radios. */
const LIP = 1.3;
const LENGTH = 0.95;
/* Por encima de 1, el labio deja la fibra sin curva: no se ve dónde empieza. */
const EASE = 1.6;
/* Píxeles de radio en los que los dos labios se juntan en el hilo. Tiene que
   ocurrir deprisa: un trazo casi recto que cambia de fila de píxeles se ve
   quebrado. */
const THROAT = 1.6;
/* Radio que ya cabe dentro del hilo. */
const CLOSED = 0.1;

/* Un anillo: distancia a la fibra, radio y cuánto mira a la pregunta, de 0 a 1. */
export type Ring = { away: number; ring: number; tilt: number };

export type Horn = {
  radius: number;
  /* Hasta dónde llega cada labio sobre la fibra. */
  lip: number;
  /* De la fibra a la garganta. */
  length: number;
  /* De la boca a la garganta. */
  rings: readonly Ring[];
};

export function hornOf(radius: number): Horn {
  const lip = LIP * radius;
  const rings: Ring[] = [];
  for (let index = 0; ; index++) {
    const part = Math.exp(-0.06 * index);
    const away = LENGTH * radius * Math.log(1 / part) * (1 - part) ** EASE;
    const ring = (lip * part) ** 3 / ((lip * part) ** 2 + THROAT ** 2);
    const last = rings[index - 1];
    const slope = last ? (away - last.away) / (last.ring - ring) : 0;
    rings.push({ away, ring, tilt: 1 / Math.hypot(1, slope) });
    if (ring < CLOSED) return { radius, lip: rings[0].ring, length: away, rings };
  }
}

/* El anillo a esa distancia de la fibra. Pasada la garganta no queda ninguno. */
export function ringAt({ rings, length }: Horn, away: number): Ring | null {
  if (away >= length) return null;
  let low = 0;
  let high = rings.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (rings[middle].away > away) high = middle;
    else low = middle;
  }
  const [from, to] = [rings[low], rings[high]];
  const part = Math.max(0, (away - from.away) / (to.away - from.away));
  return { away, ring: from.ring + (to.ring - from.ring) * part, tilt: from.tilt + (to.tilt - from.tilt) * part };
}
