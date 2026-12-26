/* Se inyecta en la página para poder compararla consigo misma: el mismo azar,
   un reloj que avanza de 60 en 60 por segundo y lienzos que se pueden leer. No
   cambia lo que se dibuja, solo cuándo. */
export function steady() {
  Math.random = () => 0.5;

  const { getContext } = HTMLCanvasElement.prototype;
  HTMLCanvasElement.prototype.getContext = function open(kind, options) {
    return getContext.call(this, kind, /webgl/.test(kind) ? { ...options, preserveDrawingBuffer: true } : options);
  };

  const natural = window.requestAnimationFrame.bind(window);
  const later = window.setTimeout.bind(window);
  const forget = window.clearTimeout.bind(window);
  const queue = new Map();
  const alarms = [];
  const drawn = new WeakMap();
  let now = performance.now();
  let last = 0;
  let frame = 0;
  let armed = false;
  let held = false;
  let goal = null;

  for (const name of ["drawArrays", "drawArraysInstanced", "drawElements"]) {
    const draw = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function watched(...values) {
      if (!drawn.has(this.canvas)) drawn.set(this.canvas, frame);
      draw.apply(this, values);
    };
  }

  const met = () => {
    if (!goal) return false;
    if (goal.at !== undefined) return frame >= goal.at;
    const first = [...document.querySelectorAll(goal.canvas)].map((canvas) => drawn.get(canvas)).find((value) => value !== undefined);
    return first !== undefined && frame >= first + goal.frames;
  };
  const beat = () => {
    armed = false;
    if (held) return;
    now += 1000 / 60;
    frame++;
    const batch = [...queue.values()];
    queue.clear();
    for (const task of batch) task(now);
    for (const alarm of alarms.filter(({ due }) => due <= now)) { alarms.splice(alarms.indexOf(alarm), 1); alarm.task(); }
    if (met()) {
      held = true;
      goal.done?.();
      goal = null;
    } else arm();
  };
  const arm = () => {
    if (armed || held) return;
    armed = true;
    natural(beat);
  };
  window.requestAnimationFrame = (task) => { queue.set(++last, task); arm(); return last; };
  window.cancelAnimationFrame = (id) => queue.delete(id);
  /* La señal de una pregunta o el envío simulado tardan siempre los mismos
     fotogramas. */
  window.setTimeout = (task, delay, ...rest) => {
    if (!(delay >= 100) || typeof task !== "function") return later(task, delay, ...rest);
    alarms.push({ id: -++last, due: now + delay, task: () => task(...rest) });
    arm();
    return -last;
  };
  window.clearTimeout = (id) => {
    const at = alarms.findIndex((alarm) => alarm.id === id);
    if (at < 0) forget(id);
    else alarms.splice(at, 1);
  };
  arm();

  window.__steady = {
    /* Se detiene `frames` después del primer dibujo de ese lienzo. */
    stop(canvas, frames) { goal = { canvas, frames }; if (!held && met()) held = true; },
    /* Avanza y vuelve a detenerse. */
    advance: (frames) => new Promise((done) => { goal = { at: frame + frames, done }; held = false; arm(); }),
    free() { goal = null; held = false; arm(); },
    get held() { return held; },
    read: (canvas) => document.querySelector(canvas)?.toDataURL("image/png").split(",")[1],
  };
}
