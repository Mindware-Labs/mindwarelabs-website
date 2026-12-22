import { decodeSurface, type Surface } from "./surface";
import { SURFACE_URL } from "./surface-url";

export type LoadedSurface = { buffer: ArrayBuffer; surface: Surface };

let pending: Promise<LoadedSurface> | null = null;

/* Una sola descarga por visita. Un fallo no se guarda, para poder reintentar. */
export function loadSurface() {
  pending ??= fetch(SURFACE_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`${SURFACE_URL}: ${response.status}`);
      return response.arrayBuffer();
    })
    .then((buffer) => ({ buffer, surface: decodeSurface(buffer) }))
    .catch((error) => {
      pending = null;
      throw error;
    });
  return pending;
}
