/* Lo que una página puede ir dejando atrás: workers, observadores,
   temporizadores y pantallas con bucle propio. Se inyecta antes de cargarla. */
export function census() {
  const live = { workers: new Set(), observers: new Set(), timers: new Set(), beats: new Set() };

  const Hired = window.Worker;
  window.Worker = class extends Hired {
    constructor(...all) { super(...all); live.workers.add(this); }

    terminate() { live.workers.delete(this); super.terminate(); }
  };
  for (const name of ["IntersectionObserver", "ResizeObserver", "MutationObserver"]) {
    const Real = window[name];
    window[name] = class extends Real {
      observe(...all) { live.observers.add(this); super.observe(...all); }

      disconnect() { live.observers.delete(this); super.disconnect(); }
    };
  }
  const { setTimeout: later, clearTimeout: forget, setInterval: often, clearInterval: cease, requestAnimationFrame: next, cancelAnimationFrame: skip } = window;
  window.setTimeout = (run, ms, ...all) => {
    const id = later((...given) => { live.timers.delete(id); if (typeof run === "function") run(...given); }, ms, ...all);
    live.timers.add(id);
    return id;
  };
  window.clearTimeout = (id) => { live.timers.delete(id); forget(id); };
  window.setInterval = (...all) => { const id = often(...all); live.timers.add(id); return id; };
  window.clearInterval = (id) => { live.timers.delete(id); cease(id); };
  window.requestAnimationFrame = (run) => {
    const id = next((now) => { live.beats.delete(id); run(now); });
    live.beats.add(id);
    return id;
  };
  window.cancelAnimationFrame = (id) => { live.beats.delete(id); skip(id); };

  window.__census = () => ({
    ...Object.fromEntries(Object.entries(live).map(([name, set]) => [name, set.size])),
    animations: document.getAnimations().length, elements: document.getElementsByTagName("*").length,
  });
}
