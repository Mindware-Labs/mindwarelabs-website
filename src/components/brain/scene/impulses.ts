/* Calendario de los impulsos espontáneos. */

/* `start` en segundos desde el póster. `x` e `y` de 0 a 1 sobre el visual. */
export type Impulse = { start: number; x: number; y: number; reach: number };

/* El que ya está en curso en el póster. A partir de ahí cada visita tiene su
   propio ritmo. */
export const OPENING: Impulse = { start: -0.77, x: 0.34, y: 0.42, reach: 0.56 };

const REGIONS = [
  [0.53, 0.32], [0.72, 0.49], [0.62, 0.60], [0.26, 0.50],
  [0.42, 0.37], [0.64, 0.25], [0.77, 0.40], [0.50, 0.53],
  [0.33, 0.28], [0.68, 0.55], [0.47, 0.64], [0.34, 0.42],
] as const;

/* `life` es lo que tarda en apagarse un impulso: hay dos canales y se
   alternan, así que el anterior al actual debe haber terminado. */
export function nextImpulse(current: Impulse, previous: Impulse | null, life: number, random = Math.random): Impulse {
  /* Alternar zonas visibles y variar el origen dentro de cada una cambia
     el recorrido por los pliegues incluso al volver a la misma zona. */
  const candidates = REGIONS.filter(([x, y]) =>
    Math.hypot(x - current.x, y - current.y) > 0.18 &&
    (!previous || Math.hypot(x - previous.x, y - previous.y) > 0.13)
  );
  const [x, y] = candidates[Math.floor(random() * candidates.length)];
  const earliest = Math.max(current.start + 0.94, previous ? previous.start + life : 0);
  return {
    start: earliest + random() * Math.max(0.4, current.start + 2.6 - earliest),
    x: x + (random() - 0.5) * 0.08,
    y: y + (random() - 0.5) * 0.07,
    reach: 0.38 + random() * 0.23,
  };
}
