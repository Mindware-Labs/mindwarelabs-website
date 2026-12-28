import type { FaqKey } from "@/lib/faq";
import type { View } from "./camera";
import { physical } from "./canvas";
import { figureOf } from "./shapes";

type Place = {
  host: HTMLElement;
  column: HTMLElement;
  /* En dos columnas el paisaje nace junto a la fibra, con el texto encima. En
     una va de borde a borde, debajo del texto. */
  wide: boolean;
};

export type Scene = {
  key: FaqKey;
  place: Place;
};

/* Dónde acaba el texto. En dos columnas cuenta la respuesta más larga: el
   paisaje y la figura quedan a la misma altura en todas. */
function footOf({ column, wide }: Place) {
  const foot = column.getBoundingClientRect().bottom;
  if (!wide) return foot;
  const answers = [...column.closest("[data-faq]")!.querySelectorAll("[data-answer]")];
  return Math.max(foot, ...answers.map((answer) => answer.getBoundingClientRect().bottom - parseFloat(getComputedStyle(answer).paddingBottom)));
}

/* Altura disponible bajo el texto para dibujar la figura. */
export function measure({ key, place }: Scene) {
  const { host, column } = place;
  const hole = host.getBoundingClientRect();
  const text = column.getBoundingClientRect();
  const half = text.width / 2;
  const middle = text.left + half;
  const view: View = { width: hole.width, height: hole.height, center: middle - hole.left, half, density: window.devicePixelRatio };
  const room = Math.max(0, Math.min(hole.height, hole.bottom - footOf(place)));
  return { view, room, figure: figureOf(key) };
}

export const sameView = (a: View, b: View) =>
  (["width", "height", "center", "half", "density"] as const).every((side) => Math.abs(a[side] - b[side]) < (side === "density" ? 0.01 : 0.5));

/* El frente entra por donde llega la señal: al pie de la fibra o, en una
   columna, desde el final de la línea. */
export const originOf = ({ width, center, half }: View, wide: boolean): readonly [x: number, z: number] =>
  wide ? [-center / half, 0.25] : [(width - center) / half, 0.9];

const gridOf = (width: number) => `${physical(width)}@${window.devicePixelRatio}`;

/* Si el hueco ya tiene una figura dibujada a su medida. */
export function isDrawn({ place: { host } }: Scene) {
  return host.querySelector("canvas")?.dataset.grid === gridOf(host.getBoundingClientRect().width);
}

/* El lienzo cae en la rejilla de la pantalla para que el navegador no lo
   remuestree. */
export function sizeCanvas(canvas: HTMLCanvasElement, host: HTMLElement, { width, height }: View) {
  const density = window.devicePixelRatio;
  const { left, top } = host.getBoundingClientRect();
  const snap = (value: number) => Math.round(value * density) / density - value;
  canvas.dataset.grid = gridOf(width);
  Object.assign(canvas.style, {
    position: "absolute",
    left: `${snap(left + window.scrollX)}px`,
    top: `${snap(top + window.scrollY)}px`,
    width: `${physical(width) / density}px`,
    height: `${physical(height) / density}px`,
  });
}

/* El lienzo entra en otro hueco, debajo del texto. Devuelve `true` si allí
   quedaba la copia de una figura. */
export function placeIn(host: HTMLElement, canvas: HTMLCanvasElement) {
  const copy = host.querySelector("canvas");
  copy?.remove();
  host.prepend(canvas);
  return Boolean(copy);
}

/* Si su respuesta sigue abierta. En dos columnas el hueco es de todas. */
export const isShown = ({ place: { host } }: Scene) => host.closest<HTMLElement>("[data-item]")?.dataset.open !== undefined;

/* El lienzo pasa a otra respuesta. La anterior puede seguir abierta: se queda
   con una copia quieta. Hay que pedirla en el mismo fotograma en que se dibuja. */
export function copyOf(canvas: HTMLCanvasElement) {
  const copy = document.createElement("canvas");
  copy.width = canvas.width;
  copy.height = canvas.height;
  copy.getContext("2d")?.drawImage(canvas, 0, 0);
  /* En el mismo sitio y a la misma medida: tampoco la copia se estira. */
  copy.style.cssText = canvas.style.cssText;
  copy.dataset.grid = canvas.dataset.grid;
  return copy;
}
