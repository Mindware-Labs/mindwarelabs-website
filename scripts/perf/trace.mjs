/* Lo que la página no puede ver de sí misma: los fotogramas que llegaron a la
   pantalla y todas las tareas de su hilo, también las del navegador. */

import { beats, blocking, round } from "./stats.mjs";

const FRAMES = "disabled-by-default-devtools.timeline.frame";
const TASKS = ["toplevel", "devtools.timeline", "loading"];

/* Traza del navegador mientras dura la acción. */
export async function traced(browser, action, categories = [FRAMES, ...TASKS]) {
  const events = [];
  const stop = browser.on("Tracing.dataCollected", ({ value }) => events.push(...value));
  await browser.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: categories } });
  let result;
  try {
    result = await action();
  } finally {
    const done = browser.once("Tracing.tracingComplete", 60_000);
    await browser.send("Tracing.end");
    await done;
    stop();
  }
  return { events, result };
}

/* El compositor anota qué fue de cada fotograma: entero, sin la parte del hilo
   principal o perdido. Un aviso de `requestAnimationFrame` no garantiza que se
   llegara a ver nada, así que esto complementa al ritmo medido en la página. */
export function presented(events) {
  const open = new Map();
  const trees = new Map();
  for (const { name, ph, args, id2, pid, ts } of events) {
    if (name !== "PipelineReporter") continue;
    const key = `${pid}:${id2?.local}`;
    if (ph === "b") open.set(key, { ...(args.frame_reporter ?? args.chrome_frame_reporter), began: ts / 1000 });
    if (ph !== "e" || !open.has(key)) continue;
    const { state, frame_type: type, layer_tree_host_id: tree, frame_sequence: turn, affects_smoothness: felt, began } = open.get(key);
    open.delete(key);
    const own = `${pid}:${tree}`;
    if (!trees.has(own)) trees.set(own, new Map());
    /* Un mismo fotograma puede informar dos veces: por el compositor y, más
       tarde, por el hilo principal. */
    const known = trees.get(own).get(turn) ?? { seen: false, whole: false, lost: false };
    const seen = /PRESENTED/.test(state);
    trees.get(own).set(turn, {
      seen: known.seen || (seen && type !== "BACKFILL"), whole: known.whole || /PRESENTED_ALL/.test(state),
      lost: known.lost || (/DROPPED/.test(state) && Boolean(felt)), at: seen ? ts / 1000 : known.at ?? began,
    });
  }
  const turns = [...trees.values()].sort((a, b) => b.size - a.size)[0];
  if (!turns) return null;
  const list = [...turns.values()];
  const shown = list.filter(({ seen }) => seen);
  const times = shown.map(({ at }) => at).sort((a, b) => a - b);
  /* Fuera del movimiento también anota perdidos que nadie esperaba. */
  const lost = list.filter(({ seen, lost: missed, at }) => missed && !seen && at > times[0] && at < times.at(-1)).length;
  const { fps, p95, p99, worst, over33, over50, over100 } = beats(times.slice(1).map((at, i) => at - times[i]));
  return { shown: shown.length, whole: shown.filter(({ whole }) => whole).length, lost, share: round(100 * lost / Math.max(1, lost + shown.length)), fps, p95, p99, worst, over33, over50, over100 };
}

/* Tareas de más de 50 ms del hilo de la página, con lo que más tardó dentro. El
   observador de la página no ve las del navegador, y Lighthouse sí las cuenta. */
export function tasks(events, seconds = Infinity) {
  const paint = events.filter(({ name }) => name === "firstContentfulPaint").at(-1);
  if (!paint) return null;
  const from = paint.ts;
  const mine = events.filter(({ pid, tid, ph }) => ph === "X" && pid === paint.pid && tid === paint.tid);
  const long = mine.filter(({ name, dur, ts }) => /RunTask$/.test(name) && dur > 50_000 && ts + dur > from && ts < from + seconds * 1e6);
  const list = long.map((task) => {
    const inside = mine.filter((one) => one !== task && !/RunTask$/.test(one.name) && one.ts >= task.ts && one.ts + one.dur <= task.ts + task.dur);
    const heaviest = inside.sort((a, b) => b.dur - a.dur)[0];
    /* Antes de la primera pintura no cuenta. */
    const start = Math.max(task.ts, from);
    return { at: round((start - from) / 1000), ms: round((task.ts + task.dur - start) / 1000), by: heaviest?.name ?? "sin nombre" };
  });
  return { blocking: round(blocking(list)), list };
}
