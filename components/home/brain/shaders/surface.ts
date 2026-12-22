import { SURFACE_WIDTH } from "../scene/surface";

/* Lectura de la muestra `id` en las texturas de datos. */
export const surface = `
  uniform highp sampler2D uPosition;
  uniform highp sampler2D uNormal;

  ivec2 texelOf(int id) {
    return ivec2(id % ${SURFACE_WIDTH}, id / ${SURFACE_WIDTH});
  }
`;
