import { inks } from "../../brain/shaders/inks";

/* Sombreadores del grano, en GLSL ES 3.00. Cada punto llega con su tono,
   opacidad, pulso y tamaño ya resueltos en `light.ts`. */

/* `view` es ancho y alto en píxeles CSS, y muestras del lienzo y del mapa de
   profundidad por píxel. `edge` es dónde empieza y termina el fundido de la
   izquierda, la altura del pie y la del texto que queda encima. `shore` es el
   ancho del fundido de la derecha. `sky` agacha el paisaje cuando ese texto
   baja. `aside` es cuánto se retira donde lo tapa la figura.

   Los tonos son los del cerebro. La sombra no baja del más oscuro: a tamaño
   real se leería negra. */
export const vertex = `
layout(location = 0) in vec4 place;
layout(location = 1) in float height;
layout(location = 2) in vec4 look;
uniform vec4 view;
uniform vec4 edge;
uniform float sky;
uniform float shore;
uniform float aside;
uniform sampler2D map;
flat out vec4 ink;
flat out float radius;

${inks}
/* Lo que la figura cubre de este grano, con un margen de aire alrededor. */
float covered(vec2 at) {
  if (aside <= 0.0) return 0.0;
  float over = 0.0;
  for (int i = 0; i < 9; i++) {
    float angle = 0.7854 * float(i);
    vec2 away = i == 8 ? vec2(0.0) : vec2(cos(angle), sin(angle)) * (i % 2 == 0 ? 5.0 : 2.5);
    ivec2 cell = clamp(ivec2((at + away) * view.w), ivec2(0), textureSize(map, 0) - 1);
    over += step(texelFetch(map, cell, 0).r, 0.999) * (i == 8 ? 4.0 : 1.0);
  }
  return aside * min(1.0, over / 4.0);
}

void main() {
  /* Mientras hay figura, el paisaje cede tinta y queda detrás. */
  float lit = mix(look.x, 0.28 + 0.72 * look.x, aside);
  float up = (place.y + height * place.z) * sky;
  float alpha = look.y * (1.0 - 0.16 * aside) * smoothstep(0.0, edge.z, up) * (1.0 - smoothstep(edge.w - 40.0, edge.w, up));
  alpha *= smoothstep(edge.x, edge.y, place.x) * smoothstep(0.0, shore, view.x - place.x);
  if (alpha > 0.004) alpha *= 1.0 - covered(vec2(place.x, up));

  vec3 tint = mix(INK_DEEP, INK_MID, smoothstep(0.08, 0.34, lit));
  tint = mix(tint, INK_SOFT, smoothstep(0.34, 0.62, lit));
  tint = mix(tint, INK_PALE, smoothstep(0.62, 1.0, lit));
  tint = mix(tint, PULSE_FRONT, look.z * 0.85);

  float size = place.w * 0.45 * look.w * (1.0 - 0.1 * aside) * view.z;
  radius = max(size, 0.6);
  alpha *= size * size / (radius * radius);
  ink = vec4(tint * alpha, alpha);
  gl_PointSize = 2.0 * radius + 1.5;
  gl_Position = vec4(2.0 * place.x / view.x - 1.0, 2.0 * up / view.y - 1.0, 0.0, 1.0);
  /* Lo que no se ve sale del encuadre y no se dibuja. */
  if (alpha < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

/* Un disco con el borde suavizado en un píxel. */
export const fragment = `
flat in vec4 ink;
flat in float radius;
out vec4 color;

void main() {
  float away = length(gl_PointCoord - 0.5) * (2.0 * radius + 1.5);
  color = ink * clamp(radius - away + 0.5, 0.0, 1.0);
}`;
