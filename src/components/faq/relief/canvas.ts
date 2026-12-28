/* La medida de un lienzo de granos. La comparten el relieve de las preguntas y
   la escultura de contacto. */

/* Píxeles físicos entre dos granos. A densidad 1 no caben más sin que se
   junten. Una pantalla densa los acerca a la vista y deja más píxeles para
   dibujar cada uno. */
export const spacingOf = (density: number) => 2.6 + 0.65 * Math.min(2, Math.max(0, density - 1));

/* Lo mismo en píxeles CSS. A partir de densidad 2 no se acercan más: el ojo no lo
   nota y un teléfono tendría que mover un 60 % más de granos. */
export const gapOf = (density: number) => spacingOf(Math.min(density, 2)) / Math.min(density, 2);

/* Píxeles de la pantalla que ocupa un lado, enteros. */
export const physical = (side: number) => Math.round(side * window.devicePixelRatio);
/* Muestras que caben en un lienzo sin pesar en un monitor enorme. */
const MOST = 12e6;
/* Mientras algo se mueve en un equipo modesto: la parte de las muestras y las que
   lleva, como mucho, cada píxel CSS. El último escalón es para el más lento. */
const EASED = 0.6;
const LIMITS = [Infinity, 1.5, 1];
/* Muestras del mapa de profundidad por píxel CSS, también en movimiento. */
const COARSE = 2;

type Size = { width: number; height: number; density: number };

/* El lienzo tiene tantos píxeles como la pantalla, o un múltiplo exacto: nunca
   se estira. Por debajo de densidad 1,5 lleva dos muestras por píxel en cada
   eje, que el navegador promedia de cuatro en cuatro. En un teléfono o en un equipo
   lento, y solo mientras algo se mueve, lleva menos: `ease` es el escalón. */
export function sample(canvas: HTMLCanvasElement, { width, height, density }: Size, ease: number) {
  const [across, down] = [physical(width), physical(height)];
  const full = density < 1.5 && across * down * 4 < MOST ? 2 : 1;
  const samples = ease ? Math.min(full * EASED, LIMITS[ease] / density) : full;
  /* El mensaje del formulario puede crecer sin cambiar el ancho. */
  const w = Math.round(across * samples);
  const h = Math.round(down * samples);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
}

/* Densidad del mapa de profundidad. Con el lienzo reducido, el mapa también baja y
   queda por encima de él: así los sombreadores saben que la trama no cabe. */
export const mapOf = (samples: number, density: number) => samples < density * 0.9 ? Math.min(density, COARSE) : density;

/* Un punto de la ventana, desde la esquina inferior izquierda del lienzo. */
export function within(canvas: HTMLCanvasElement, clientX: number, clientY: number) {
  const { left, right, top, bottom } = canvas.getBoundingClientRect();
  const inside = clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
  return inside ? [clientX - left, bottom - clientY] as const : null;
}
