/* La respuesta al puntero: los granos de debajo se abren y crecen un poco.
   `lens` es su sitio y su fuerza. */
export const bend = `
uniform vec3 lens;

float bend(inout vec2 at) {
  const float RADIUS = 64.0;
  vec2 away = at - lens.xy;
  float near = lens.z * pow(max(0.0, 1.0 - dot(away, away) / (RADIUS * RADIUS)), 2.0);
  at += away * 0.24 * near;
  return 1.0 + 0.3 * near;
}
`;
