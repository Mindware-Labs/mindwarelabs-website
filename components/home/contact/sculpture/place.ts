import { spacingOf } from "../../faq/relief/canvas";

/* Medidas del sobre con su margen de giro y de la marca final. */
const WIDE = 422;
const TALL = 214;
const MARK_HALF = 125;
/* Lo que el lienzo entra bajo el botón, en píxeles CSS. */
const UNDER = 24;

export type Place = {
  /* Esquina, respecto a la sección, y medidas. En píxeles CSS. */
  left: number;
  top: number;
  width: number;
  height: number;
  density: number;
  /* Centro del dibujo, desde la esquina inferior izquierda. */
  center: readonly [x: number, y: number];
  scale: number;
  /* En unidades: separación entre granos, largo de los brazos hasta el botón,
     hasta dónde se ven en reposo y radio del extremo del botón. En una columna
     no lo tocan: es 0. */
  gap: number;
  reach: number;
  edge: number;
  drop: number;
  cap: number;
};

/* La altura disponible para el sobre es la que queda entre el texto y
   el correo directo. Al crecer el mensaje, el botón y el correo bajan
   juntos y el sobre se mantiene centrado en ese espacio. */
export function measure(root: HTMLElement, done: boolean): Place | null {
  const hole = root.querySelector("[data-sculpture]")!.getBoundingClientRect();
  if (!hole.height) return null;
  const all = root.getBoundingClientRect();
  const send = root.querySelector("[data-send]")!.getBoundingClientRect();
  const host = (done && root.querySelector("[data-perch]")?.getBoundingClientRect()) || hole;
  const density = window.devicePixelRatio;
  const wide = send.left > hole.right;
  const middle = (hole.left + hole.right) / 2;
  const scale = Math.min(hole.height / TALL, hole.width / WIDE);
  const gapY = wide ? (send.top + send.bottom - hole.top - hole.bottom) / 2 : 0;
  const above = done ? MARK_HALF * scale : hole.height / 2;
  const below = Math.max(MARK_HALF * scale, gapY + send.height / 2);
  /* El lienzo cae en la rejilla de la pantalla y no se remuestrea. */
  const snap = (value: number, origin: number) => Math.round((value + origin) * density) / density - origin;
  const middleY = (host.top + host.bottom) / 2 - all.top;
  const top = snap(middleY - above, all.top + window.scrollY);
  const height = Math.round((above + below) * density) / density;
  return {
    left: snap(0, all.left + window.scrollX),
    top,
    width: Math.round((wide ? send.left + UNDER - all.left : all.width) * density) / density,
    height,
    density,
    center: [(host.left + host.right) / 2 - all.left, top + height - middleY],
    scale,
    gap: spacingOf(density) / density / scale,
    reach: ((wide ? send.left : all.right) - middle) / scale,
    drop: gapY / scale,
    edge: hole.width / 2 / scale,
    cap: wide ? send.height / 2 / scale : 0,
  };
}

/* Si el tejido sirve para esta medida. Un cambio pequeño no se nota. */
export const fits = (a: Place, b: Place) =>
  a.density === b.density && Math.abs(a.gap / b.gap - 1) < 0.04 && Math.abs(a.reach - b.reach) < 0.4;

/* Si nada ha cambiado de sitio ni de medida. */
export const same = (a: Place, b: Place) => Object.values(a).join() === Object.values(b).join();

/* Lleva el lienzo a su sitio. Si cambia de hueco, viaja hasta él desde donde se
   veía. Si estaba lejos, desde poco más allá del borde de la ventana. */
export function settle(canvas: HTMLCanvasElement, place: Place, before: Place | null) {
  const { left, top, width, height } = place;
  const seen = before && canvas.getBoundingClientRect();
  /* Con `transform`, cambiar de sitio no cuenta como un salto de la página. */
  Object.assign(canvas.style, { transform: `translate(${left}px, ${top}px)`, width: `${width}px`, height: `${height}px` });
  if (!before || !seen) return;
  for (const journey of canvas.getAnimations()) journey.cancel();
  const now = canvas.getBoundingClientRect();
  const far = window.innerHeight * 0.7;
  const aside = seen.left + before.center[0] - now.left - place.center[0];
  const away = Math.min(far, Math.max(-far, seen.bottom - before.center[1] - now.bottom + place.center[1]));
  canvas.animate({ translate: [`${aside}px ${away}px`, "0 0"] }, { duration: 1000, easing: "cubic-bezier(0.5, 0, 0.14, 1)" });
}

/* Giro hacia los lados y después hacia arriba, por columnas. */
export function turnOf(yaw: number, pitch: number) {
  const [sy, cy, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
  return [cy, sy * sp, -sy * cp, 0, cp, sp, sy, -cy * sp, cy * cp];
}
