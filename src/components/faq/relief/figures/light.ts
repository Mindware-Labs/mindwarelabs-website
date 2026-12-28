import { DEEP } from "./optics";

/* La luz de estudio de las figuras, leída del mapa de profundidad: qué queda
   detrás, cuánta luz cierran las piezas vecinas y dónde cae su sombra. Mira
   `around` puntos alrededor y `along` hacia la lámpara: a un grano le bastan
   pocos y una superficie lisa pide más. Las dos cuentas son enteros de GLSL. */
const studioOf = (around: string, along: string) => `
uniform sampler2D map;
/* Lámpara arriba a la izquierda, como en el cerebro, y un relleno tenue. Está
   cerca: \`fade\` es lo que se apaga por unidad al alejarse de ella. El dibujo
   puede moverla antes de pedir la luz. */
vec3 lamp = vec3(-0.5, 0.62, 0.605);
vec2 fade = vec2(-0.00208, 0.0026);
/* Cada píxel puede empezar a mirar por un lado distinto. */
float spin = 0.0;
const vec3 FILL = vec3(0.62, -0.5, 0.605);

float depthAt(vec2 at) {
  ivec2 cell = clamp(ivec2(at * view.w), ivec2(0), textureSize(map, 0) - 1);
  return (0.5 - texelFetch(map, cell, 0).r) * ${(2 * DEEP).toFixed(1)};
}

/* Si otra pieza tapa el grano entero. Lo que asoma lo recorta después
   cada píxel. */
bool buried(vec2 at) {
  float bar = point.z + camera.w * 3.0;
  float half_ = camera.w * zoom * 0.6;
  return depthAt(at) > bar && depthAt(at + vec2(half_, 0.0)) > bar && depthAt(at - vec2(half_, 0.0)) > bar
    && depthAt(at + vec2(0.0, half_)) > bar && depthAt(at - vec2(0.0, half_)) > bar;
}

/* Oclusión ambiental: cavidades y zonas de contacto. */
float shelter(vec2 at) {
  const float REACH = 10.0;
  int around = ${around};
  float shut = 0.0;
  for (int i = 0; i < around; i++) {
    float angle = spin + 2.399963 * float(i);
    vec2 away = vec2(cos(angle), sin(angle)) * REACH * sqrt((float(i) + 0.6) / float(around));
    vec3 to = vec3(away, depthAt(at + away * zoom) - point.z);
    float reach = length(to);
    shut += max(0.0, dot(normal, to) / reach - 0.14) * smoothstep(REACH * 1.7, REACH * 0.25, reach);
  }
  return min(1.0, shut / float(around) * 3.4);
}

/* La sombra que proyecta una pieza sobre la de atrás. */
float shadow() {
  const float FAR = 22.0;
  vec3 from = point + normal * camera.w * 1.4;
  int along = ${along};
  float dark = 0.0;
  for (int i = 1; i <= along; i++) {
    float gone = FAR * float(i) / float(along);
    vec3 ray = from + lamp * gone;
    float over = depthAt(project(ray)) - ray.z;
    dark = max(dark, smoothstep(0.2, 2.4, over) * smoothstep(26.0, 14.0, over) * (1.0 - 0.75 * gone / FAR));
  }
  return dark;
}

/* Del 0, en sombra, al 1. */
float shine(vec2 at) {
  float key = smoothstep(-0.12, 0.76, dot(normal, lamp) + dot(point.xy, fade)) * (1.0 - 0.72 * shadow());
  float fill = 0.12 * max(0.0, dot(normal, FILL));
  float edge = 0.45 + 0.55 * smoothstep(0.04, 0.5, facing);
  /* Un brillo corto, donde la lámpara se refleja en el papel. */
  float gloss = 0.3 * pow(max(0.0, dot(normal, normalize(lamp + vec3(0.0, 0.0, 1.0)))), 24.0);
  return clamp((key * 0.9 + fill + gloss) * edge * (1.0 - 0.85 * shelter(at)), 0.0, 1.0);
}

/* Más contraste entre la luz y la sombra que entre los tonos medios. */
float contrast(float tone) {
  return mix(tone, smoothstep(0.0, 1.0, tone), 0.6);
}
`;

/* Con el lienzo reducido, en movimiento, la superficie mira algo más de la mitad. */
const eased = (full: number, less: number) => `view.z < view.w * 0.9 ? ${less} : ${full}`;

export const studio = studioOf("14", "12");
export const fineStudio = studioOf(eased(36, 20), eased(24, 13));
