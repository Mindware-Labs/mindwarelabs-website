/* Las medidas que dependen de la pantalla, en píxeles CSS que suman píxeles
   físicos enteros. La trama y el hilo caen así en su centro, sin emborronarse. */
export type Grid = {
  /* Entre dos columnas de granos y entre dos granos de una columna. */
  across: number;
  down: number;
  /* Medio ancho del hilo. */
  hair: number;
};

export const gridOf = (density: number): Grid => ({
  across: Math.max(3, Math.round(2.5 * density)) / density,
  down: 2 * Math.max(2, Math.round(1.5 * density)) / density,
  /* Hasta densidad 1,75, un solo píxel. Más fino se perdería en las densas. */
  hair: density < 1.75 ? 0.5 / density : 0.5,
});
