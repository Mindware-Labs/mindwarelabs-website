/* Superficie esculpida del cerebro (scripts/brain/build.mjs).

   Cada muestra ocupa 10 bytes en columnas consecutivas: posición uint16 × 3,
   normal octaédrica int8 × 2, altura del pliegue y semilla. Las muestras
   llegan ordenadas de atrás hacia delante para la pose de reposo. */

/* Las posiciones van de −RANGE a RANGE. */
export const RANGE = 0.8;
const BYTES = 10;

/* Ancho de las texturas de datos. El shader usa el mismo valor. */
export const SURFACE_WIDTH = 256;

export type Surface = {
  count: number;
  /* xyz y altura (0 surco, 1 cresta). */
  position: Float32Array;
  /* Normal y semilla. */
  normal: Float32Array;
};

export function decodeSurface(buffer: ArrayBuffer): Surface {
  const count = buffer.byteLength / BYTES;
  const packed = new Uint16Array(buffer, 0, count * 3);
  const octahedral = new Int8Array(buffer, count * 6, count * 2);
  const height = new Uint8Array(buffer, count * 8, count);
  const seed = new Uint8Array(buffer, count * 9, count);
  /* Se completa la última fila para poder subirlo tal cual a la GPU. */
  const texels = Math.ceil(count / SURFACE_WIDTH) * SURFACE_WIDTH;
  const position = new Float32Array(texels * 4);
  const normal = new Float32Array(texels * 4);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 3; k++) position[i * 4 + k] = (packed[i * 3 + k] / 65535 * 2 - 1) * RANGE;
    position[i * 4 + 3] = height[i] / 255;
    let x = octahedral[i * 2] / 127;
    let y = octahedral[i * 2 + 1] / 127;
    const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      const flipped = (1 - Math.abs(y)) * (x < 0 ? -1 : 1);
      y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1);
      x = flipped;
    }
    const length = Math.hypot(x, y, z);
    normal[i * 4] = x / length;
    normal[i * 4 + 1] = y / length;
    normal[i * 4 + 2] = z / length;
    normal[i * 4 + 3] = seed[i] / 255;
  }
  return { count, position, normal };
}
