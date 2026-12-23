import { inks } from "../../brain/shaders/inks";

/* Sombreadores del grano, en GLSL ES 3.00. Cada punto llega con su tono,
   opacidad, pulso y tamaño ya resueltos en `light.ts`. */

/* `view` es ancho, alto y muestras del lienzo por píxel CSS. `edge` es dónde
   empieza y termina el fundido de la izquierda, la altura del pie y la del
   texto que queda encima. `sky` agacha el paisaje cuando ese texto baja.

   Los tonos son los del cerebro. La sombra no baja del más oscuro: a tamaño
   real se leería negra. */
export const vertex = `#version 300 es
layout(location = 0) in vec4 place;
layout(location = 1) in float height;
layout(location = 2) in vec4 look;
uniform vec3 view;
uniform vec4 edge;
uniform float sky;
flat out vec4 ink;
flat out float radius;

${inks}
void main() {
  float up = (place.y + height * place.z) * sky;
  float margin = place.z == 0.0 ? 12.0 : 40.0;
  float alpha = look.y * smoothstep(0.0, edge.z, up) * (1.0 - smoothstep(edge.w - margin, edge.w, up));
  if (edge.y > 0.0) alpha *= smoothstep(edge.x, edge.y, place.x);

  vec3 tint = mix(INK_DEEP, INK_MID, smoothstep(0.08, 0.34, look.x));
  tint = mix(tint, INK_SOFT, smoothstep(0.34, 0.62, look.x));
  tint = mix(tint, INK_PALE, smoothstep(0.62, 1.0, look.x));
  tint = mix(tint, PULSE_FRONT, look.z * 0.85);
  ink = vec4(tint * alpha, alpha);

  radius = place.w * 0.45 * look.w * view.z;
  gl_PointSize = 2.0 * radius + 1.5;
  gl_Position = vec4(2.0 * place.x / view.x - 1.0, 2.0 * up / view.y - 1.0, 0.0, 1.0);
  /* Lo que no se ve sale del encuadre y no se dibuja. */
  if (alpha < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

/* Un disco con el borde suavizado en un píxel. */
export const fragment = `#version 300 es
precision mediump float;
flat in vec4 ink;
flat in float radius;
out vec4 color;

void main() {
  float away = length(gl_PointCoord - 0.5) * (2.0 * radius + 1.5);
  color = ink * clamp(radius - away + 0.5, 0.0, 1.0);
}`;
