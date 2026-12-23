import type { FaqKey } from "@/lib/faq";
import type { View } from "./camera";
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

/* Altura disponible bajo el texto para dibujar la figura. */
export function measure({ key, place: { host, column, wide } }: Scene) {
  const hole = host.getBoundingClientRect();
  const text = column.getBoundingClientRect();
  const half = text.width / 2;
  const middle = text.left + half;
  const view: View = { width: hole.width, height: hole.height, center: middle - hole.left, half };
  const room = wide ? Math.min(hole.height, hole.bottom - text.bottom) : 1e6;
  return { view, room, figure: figureOf(key) };
}

export const sameView = (a: View, b: View) =>
  (["width", "height", "center", "half"] as const).every((side) => Math.abs(a[side] - b[side]) < 0.5);

/* El frente entra por donde llega la señal: al pie de la fibra o, en una
   columna, desde el final de la línea. */
export const originOf = ({ width, center, half }: View, wide: boolean): readonly [x: number, z: number] =>
  wide ? [-center / half, 0.25] : [(width - center) / half, 0.9];

/* Una muestra por píxel físico, con un máximo de dos por píxel CSS. */
const samplesOf = (side: number) => Math.round(side * Math.min(window.devicePixelRatio, 2));

/* Si el hueco ya tiene una figura dibujada a su medida. */
export function isDrawn({ place: { host } }: Scene) {
  return host.querySelector("canvas")?.width === samplesOf(host.getBoundingClientRect().width);
}

/* El lienzo cae en la rejilla de la pantalla para que el navegador no lo
   remuestree. */
export function sizeCanvas(canvas: HTMLCanvasElement, host: HTMLElement, { width, height }: View) {
  const density = window.devicePixelRatio;
  const samples = Math.min(density, 2);
  const { left, top } = host.getBoundingClientRect();
  const snap = (value: number) => Math.round(value * density) / density - value;
  canvas.width = samplesOf(width);
  canvas.height = samplesOf(height);
  Object.assign(canvas.style, {
    position: "absolute",
    left: `${snap(left + window.scrollX)}px`,
    top: `${snap(top + window.scrollY)}px`,
    width: `${canvas.width / samples}px`,
    height: `${canvas.height / samples}px`,
  });
}

/* Un punto de la ventana, desde la esquina inferior izquierda del lienzo. */
export function within(canvas: HTMLCanvasElement, clientX: number, clientY: number) {
  const { left, right, top, bottom } = canvas.getBoundingClientRect();
  const inside = clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
  return inside ? [clientX - left, bottom - clientY] as const : null;
}

/* El lienzo entra en otro hueco, debajo del texto. Devuelve `true` si allí
   quedaba la copia de una figura. */
export function placeIn(host: HTMLElement, canvas: HTMLCanvasElement) {
  const copy = host.querySelector("canvas");
  copy?.remove();
  host.prepend(canvas);
  return Boolean(copy);
}

/* El lienzo pasa a otra respuesta. La anterior puede seguir abierta: se queda
   con una copia quieta. */
export function leaveCopy(canvas: HTMLCanvasElement) {
  const copy = document.createElement("canvas");
  copy.width = canvas.width;
  copy.height = canvas.height;
  copy.getContext("2d")?.drawImage(canvas, 0, 0);
  Object.assign(copy.style, { width: "100%", height: "100%", objectFit: "cover", objectPosition: "bottom" });
  canvas.replaceWith(copy);
}
