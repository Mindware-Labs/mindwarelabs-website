import { SURFACE_WIDTH } from "../scene/surface";

/* Las matrices de la pose y la lectura de la muestra `id` en las texturas de
   datos. */
export const surface = `
  uniform mat4 projectionMatrix;
  uniform mat4 modelViewMatrix;
  uniform mat3 normalMatrix;
  uniform sampler2D uPosition;
  uniform sampler2D uNormal;

  ivec2 texelOf(int id) {
    return ivec2(id % ${SURFACE_WIDTH}, id / ${SURFACE_WIDTH});
  }
`;
