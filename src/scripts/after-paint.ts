type Task = () => void;

/* Si la página puede verse ya lejos del principio: con un ancla, al volver de un
   artículo, con Atrás o al recargar. */
export function landsBelow(root: ParentNode = document) {
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return Boolean(location.hash) || scrollY > 0 || visit?.type !== "navigate" || root.querySelector("[data-track][data-seen]") !== null;
}

/* Hace cada tarea en su turno, después de la primera pintura. Montar de una vez lo
   que queda bajo la portada retrasaba el titular y, en un teléfono, ocupaba la página
   más de 50 ms seguidos. Entre una tarea y otra el navegador puede pintar y atender
   un gesto. En una pestaña de fondo no hay fotogramas que esperar. */
export function afterPaint(tasks: readonly Task[]) {
  const queue = [...tasks];
  const next = () => {
    queue.shift()?.();
    if (queue.length) setTimeout(next);
  };
  if (document.hidden) next();
  else requestAnimationFrame(() => setTimeout(next));
}
