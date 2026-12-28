import type { Grid } from "./grid";
import type { Membrane } from "./membrane";
import { ramp } from "./shapes";

/* Sombra de la figura en el suelo: dónde cae y cuánto oscurece. */
const SHADE = 0.42;
const shadeAt = (x: number, z: number) => Math.exp(-((x / 0.72) ** 2) - ((z - 0.34) / 0.2) ** 2);

/* Tono, opacidad, pulso y tamaño de cada grano, de 0 a 255. Como en el
   cerebro, la luz se dibuja con tinta: en sombra el grano es mayor y más
   oscuro, y en la ladera iluminada se afina y deja ver el papel. Con el tema
   oscuro es al revés: crece lo que recibe luz. */
export function light(grid: Grid, { heights, pulse, veil }: Membrane, looks: Uint8Array, figure = 0, dark = false) {
  const { x, z, columns, rows, places, gapX, gapZ, chance, skyline } = grid;
  /* Silueta de lo ya visto, con dos medidas por columna porque las filas
     alternas van desplazadas. Lo que queda por debajo está detrás. */
  skyline.fill(-1);
  for (let row = 0, i = 0; row < rows; row++) {
    const slopeX = 0.31 / gapX[row];
    const slopeZ = 0.21 / gapZ;
    const air = ramp(1, 0.28, row * gapZ);
    let before = -1;
    for (let column = 0; column < columns; column++, i++) {
      const at = i * 4;
      const height = heights[i];
      const top = places[at + 1] + height * places[at + 2];
      const spot = column * 2 + (row % 2) + 1;
      const hidden = top < skyline[spot] - 0.5;
      if (top > skyline[spot]) skyline[spot] = top;
      /* Entre dos granos, la silueta sigue la línea que los une. */
      if (column && (before + top) / 2 > skyline[spot - 1]) skyline[spot - 1] = (before + top) / 2;
      before = top;
      if (hidden) { looks[at + 1] = 0; continue; }

      const dx = ((column < columns - 1 ? heights[i + 1] : height) - (column ? heights[i - 1] : height)) * slopeX;
      const dz = ((row < rows - 1 ? heights[i + columns] : height) - (row ? heights[i - columns] : height)) * slopeZ;
      /* Luz rasante desde la izquierda, como en el resto de la página. */
      const lit = ramp(0.2, 1, (dx * 0.62 + 0.6 + dz * 0.4) / Math.sqrt(dx * dx + dz * dz + 1));
      const tone = figure ? lit * (1 - SHADE * figure * shadeAt(x[i], z[i])) : lit;
      const neuron = chance[i] > 0.993;
      const bare = dark ? 1 - tone : tone;
      const beat = pulse[i];
      looks[at] = tone * 255;
      looks[at + 1] = Math.min(1, (0.96 - 0.36 * bare) * (1 + 0.4 * beat) + (neuron ? 0.2 : 0)) * air * (1 - veil[i]) * 255;
      looks[at + 2] = beat * 0.62 * 255;
      looks[at + 3] = (neuron ? 1 : (0.66 - 0.39 * bare) * (1 + 0.35 * beat)) * 255;
    }
  }
}
