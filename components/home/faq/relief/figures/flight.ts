/* El viaje de cada grano entre el paisaje y su figura. `flight` es la fase de 0
   a 1, la altura del hueco y el número del cuerpo. `ground` es la altura del
   paisaje: una columna por tramo del lienzo y una fila por distancia. */
export const flight = `
uniform sampler2D ground;
uniform vec3 flight;

float floorAt(float left, float far) {
  ivec2 size = textureSize(ground, 0);
  float column = left / view.x * float(size.x - 1);
  int row = int(far * float(size.y));
  float here = texelFetch(ground, ivec2(int(column), row), 0).r;
  float next = texelFetch(ground, ivec2(min(int(column) + 1, size.x - 1), row), 0).r;
  return mix(here, next, fract(column));
}

/* El grano sale del paisaje y a él vuelve. Suben primero los de abajo, cada
   uno a su tiempo. Devuelve lo que se ve de él y deja en \`risen\` cuánto ha
   recorrido. */
float fly(inout vec2 at, out float risen) {
  risen = 1.0;
  if (flight.x >= 1.0) return 1.0;
  /* Dos azares por grano, siempre los mismos y sin repetición a la vista. */
  uint mixed = (uint(gl_VertexID) + uint(flight.z) * 7919u + 1u) * 2654435769u;
  mixed ^= mixed >> 15u;
  mixed *= 2246822519u;
  mixed ^= mixed >> 13u;
  float seed = float(mixed & 1023u) / 1024.0;
  float other = float((mixed >> 10u) & 1023u) / 1024.0;
  float height = clamp((at.y - camera.y) / (128.0 * camera.z) + 0.5, 0.0, 1.0);
  float order = 0.42 * height + 0.16 * seed;
  risen = smoothstep(order, order + 0.42, flight.x);
  if (risen <= 0.0) return 0.0;
  float from = clamp(camera.x + (at.x - camera.x) * 1.25 + (seed - 0.5) * 90.0 * camera.z, 0.0, view.x);
  float low = min(flight.y - 1.0, floorAt(from, other));
  float drift = sin(3.14159 * risen) * (other - 0.5) * 34.0 * camera.z;
  at = vec2(clamp(mix(from, at.x, risen) + drift, 0.0, view.x), mix(low, at.y, pow(risen, 1.35)));
  return smoothstep(0.0, 0.3, risen);
}
`;
