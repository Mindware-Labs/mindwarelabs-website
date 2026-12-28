import { DEEP } from "./optics";

/* Un grano es un punto de tinta con el borde exacto. La distancia a la elipse
   se calcula sin derivadas, porque su tamaño en muestras ya se conoce, y el
   borde se suaviza en una sola muestra. */
export const dot = `
uniform vec4 view;
uniform sampler2D map;
flat in vec4 ink;
flat in vec4 shape;
flat in vec4 plane;
flat in vec4 home;
out vec4 color;

float edge(vec2 at) {
  vec2 near = vec2(dot(at, shape.xy), dot(at, vec2(-shape.y, shape.x))) / shape.zw;
  float rim = length(near);
  return rim < 1e-3 ? -shape.z : rim * (rim - 1.0) / length(near / shape.zw);
}

/* Lo que la figura deja ver en este píxel. Las cuatro medidas vecinas del mapa
   suavizan el corte, así que una silueta tapa a la otra sin dientes. */
float sight() {
  vec2 spot = (gl_FragCoord.xy / view.z - home.zw) * view.w - 0.5;
  vec2 part = fract(spot);
  float seen = 0.0;
  for (int i = 0; i < 4; i++) {
    ivec2 step = ivec2(i & 1, i >> 1);
    vec2 share = mix(1.0 - part, part, vec2(step));
    if (share.x * share.y < 0.004) continue;
    ivec2 cell = clamp(ivec2(floor(spot)) + step, ivec2(0), textureSize(map, 0) - 1);
    float over = (0.5 - texelFetch(map, cell, 0).r) * ${(2 * DEEP).toFixed(1)};
    float own = plane.z + dot(plane.xy, (vec2(cell) + 0.5) / view.w - home.xy);
    seen += share.x * share.y * (1.0 - smoothstep(0.9, 1.6, (over - own) / plane.w));
  }
  return seen;
}

void main() {
  vec2 at = vec2(gl_PointCoord.x - 0.5, 0.5 - gl_PointCoord.y) * (2.0 * shape.w + 2.0);
  float cover = clamp(0.5 - edge(at), 0.0, 1.0);
  if (cover > 0.0) cover *= sight();
  if (cover <= 0.0) discard;
  color = ink * cover;
}`;
