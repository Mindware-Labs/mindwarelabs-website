/* Estado del puntero que comparte el contenedor con la escena. `x` e `y` van
   de −1 a 1 sobre el visual, con `y` hacia abajo. Cada pulsación suma un
   `tap` y deja su posición. Vive en una referencia: no provoca renderizados. */
export type BrainPointer = {
  x: number;
  y: number;
  inside: boolean;
  taps: number;
  tapX: number;
  tapY: number;
};

export const restingPointer = (): BrainPointer => ({ x: 0, y: 0, inside: false, taps: 0, tapX: 0, tapY: 0 });
