/* Cuentas comunes a todas las mediciones. */

export const round = (value, places = 1) => Math.round(value * 10 ** places) / 10 ** places;

/* Valor por debajo del cual queda esa parte de la lista, de 0 a 1. Entre dos
   datos se interpola: la mediana de una lista par es la media de los centrales. */
export function quantile(list, part) {
  const sorted = [...list].sort((a, b) => a - b);
  if (!sorted.length) return 0;
  const at = (sorted.length - 1) * part;
  const low = Math.floor(at);
  return sorted[low] + (sorted[Math.min(low + 1, sorted.length - 1)] - sorted[low]) * (at - low);
}

export const median = (list) => quantile(list, 0.5);

/* La mediana de cada dato en varias repeticiones. `spread` conserva el mínimo y
   el máximo: sin ellos no se sabe si una diferencia es ruido. */
export function middle(runs) {
  const out = { runs: runs.length };
  const spread = {};
  for (const [key, value] of Object.entries(runs[0])) {
    const list = runs.map((run) => run[key]);
    if (typeof value !== "number") {
      out[key] = value && typeof value === "object" && !Array.isArray(value) ? middle(list) : value;
      continue;
    }
    out[key] = round(median(list), 4);
    spread[key] = [round(Math.min(...list), 4), round(Math.max(...list), 4)];
  }
  return Object.keys(spread).length ? { ...out, spread } : out;
}

/* Milisegundos que cada tarea retiene la página más allá de los 50 que ya se
   notan. No es el TBT de Lighthouse: aquel va de la primera pintura al momento en
   que la página queda libre. Aquí el tramo lo elige quien llama. */
export const blocking = (tasks) => tasks.reduce((sum, { ms }) => sum + Math.max(0, ms - 50), 0);

const rates = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 240];

/* Los hercios de la pantalla según lo que separa a dos fotogramas seguidos. El
   tramo rápido de la lista es el que no perdió ninguno. */
export function rateOf(gaps) {
  const beat = quantile(gaps.filter((gap) => gap > 2), 0.25);
  if (!beat) return 60;
  const hertz = 1000 / beat;
  return rates.reduce((best, rate) => Math.abs(rate - hertz) < Math.abs(best - hertz) ? rate : best);
}

/* Resumen de una lista de separaciones entre fotogramas, en milisegundos. */
export function beats(gaps, hertz = rateOf(gaps)) {
  const total = gaps.reduce((sum, gap) => sum + gap, 0);
  const over = (limit) => gaps.filter((gap) => gap > limit + 1).length;
  return {
    hertz, fps: total ? round(1000 * gaps.length / total) : 0,
    p50: round(quantile(gaps, 0.5)), p95: round(quantile(gaps, 0.95)), p99: round(quantile(gaps, 0.99)), worst: round(Math.max(0, ...gaps)),
    /* Los que no llegaron, al ritmo de esta pantalla. */
    dropped: gaps.reduce((sum, gap) => sum + Math.max(0, Math.round(gap * hertz / 1000) - 1), 0),
    over17: over(1000 / 60), over33: over(1000 / 30), over50: over(50), over100: over(100),
  };
}
