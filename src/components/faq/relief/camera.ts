/* Un paisaje visto desde una colina baja. `x` va de -1 a 1 sobre la columna de
   la respuesta y sigue hasta los bordes del lienzo. `z` va de 0, delante, a 1,
   en el horizonte. */
const DEPTH = 1.35;
const HORIZON = 0.46;
const LIFT = 0.68;

/* Medidas en píxeles CSS. */
export type View = {
  width: number;
  height: number;
  /* Centro y mitad del ancho de la columna de la respuesta. */
  center: number;
  half: number;
  /* Píxeles físicos por píxel CSS. */
  density: number;
};

/* Tamaño aparente a esa distancia. */
export const shrink = (z: number) => 1 / (1 + DEPTH * z);

const FARTHEST = shrink(1);

/* Dónde cae un punto: posición horizontal, suelo desde el borde inferior y
   píxeles por unidad de altura. */
export function place(view: View, x: number, z: number) {
  const near = shrink(z);
  return {
    left: view.center + x * near * view.half,
    ground: view.height * HORIZON * (1 - near) / (1 - FARTHEST),
    lift: view.height * LIFT * near,
  };
}

/* Hasta dónde debe llegar una fila para cubrir los dos bordes del lienzo. */
export const reach = ({ width, center, half }: View) => Math.max(center, width - center) / half;
