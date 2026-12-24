import { EYE } from "./stipple";

/* Cómo ve la cámara un grano. Lo comparten las figuras de las preguntas y la
   escultura de contacto: quien coloca el grano deja su sitio en `point` y su
   orientación en `normal`, y llama a `behold`. `view` es ancho y alto en
   píxeles CSS, y muestras del lienzo y del mapa de profundidad por píxel.
   `camera` es el centro de la figura, píxeles por unidad de dibujo y
   separación entre granos en esas unidades. */
export const eye = `
uniform vec4 view;
uniform vec4 camera;

const float EYE = ${EYE.toFixed(1)};
vec3 point;
vec3 normal;
float facing;
/* Píxeles CSS por unidad de dibujo a la distancia del grano. */
float zoom;

vec2 project(vec3 p) {
  return camera.xy + p.xy * camera.z * EYE / (EYE - p.z);
}

void behold() {
  facing = dot(normal, normalize(vec3(-point.xy, EYE - point.z)));
  zoom = camera.z * EYE / (EYE - point.z);
}
`;

export const optics = `${eye}
void hide() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = 1.0;
}
`;

/* La profundidad del mapa, de 0 a 1, cubre este espacio a cada lado. */
export const DEEP = 260;

/* Primera pasada: solo profundidad. Un disco inclinado por grano cierra la
   superficie, como en el cerebro. */
export const carve = `
out vec3 lean;
flat out float cover;
flat out float across;

void carve(float size) {
  cover = max(camera.w * size, 0.75 / (zoom * view.w));
  lean = vec3(normal.xy, max(facing, 0.1));
  across = 2.0 * cover * zoom * view.w + 1.0;
  gl_PointSize = across;
  gl_Position = vec4(2.0 * project(point) / view.xy - 1.0, -point.z / ${DEEP.toFixed(1)}, 1.0);
}
`;

export const mapFragment = `
in vec3 lean;
flat in float cover;
flat in float across;

void main() {
  vec2 away = vec2(gl_PointCoord.x - 0.5, 0.5 - gl_PointCoord.y) * across / (across - 1.0) * 2.0 * cover;
  float rise = -dot(away, lean.xy) / lean.z;
  if (dot(away, away) + rise * rise > cover * cover) discard;
  gl_FragDepth = gl_FragCoord.z - rise / ${(2 * DEEP).toFixed(1)};
}`;
