import { fineStudio } from "./light";
import { DEEP, eye } from "./optics";
import { rise } from "./rise";
import { screen } from "./screen";

/* Sombreadores de las superficies: su profundidad, su luz, sus aristas y la
   hoja en la que se componen antes de pasar al lienzo. */
export const solidNames = ["view", "camera", "turn", "spot", "look", "map", "lens", "corner", "pulses"] as const;

const place = `
layout(location = 0) in vec4 place;
layout(location = 1) in vec4 side;
uniform mat3 turn;
uniform vec4 spot;
${eye}
vec4 seen(vec2 at, float z) {
  /* Mantener w hasta la división de perspectiva hace que una arista y su
     cara coincidan también en el centro de un triángulo largo. */
  float w = 1.0 - z / EYE;
  return vec4((2.0 * at / view.xy - 1.0) * w, -z / ${DEEP.toFixed(1)}, w);
}
`;

export const solidVertex = `${place}
out vec3 where;
out vec3 up;
layout(location = 2) in float finish;
out float own;
out float way;
out float satin;

void main() {
  satin = finish;
  where = spot.xyz + turn * (place.xyz * spot.w);
  up = turn * side.xyz;
  own = place.w;
  way = side.w;
  gl_Position = seen(project(where), where.z);
}`;

/* Solo el mapa que leen la luz y los granos necesita profundidad lineal. */
export const depthFragment = `
in vec3 where;
in float way;
uniform vec4 look;

void main() {
  if (way > look.z) discard;
  gl_FragDepth = 0.5 - where.z / ${(2 * DEEP).toFixed(1)};
}`;

const trace = `
float signalAt(float path) {
  return look.w < 0.0 || look.w > 1.0 ? 0.0 : smoothstep(0.09, 0.0, abs(path - look.w));
}`;
export const solidFragment = (signal = trace) => `
in vec3 where;
in vec3 up;
in float own;
in float way;
in float satin;
uniform vec4 look;
${eye}
${fineStudio}
${signal}
${screen}
out vec4 color;

void main() {
  if (way > look.z) discard;
  point = where;
  /* Por dentro solo se ve la punta de un trazo a medio escribir: lleva una luz
     pareja y parece maciza. */
  normal = gl_FrontFacing ? normalize(up) : vec3(0.0, 0.0, 1.0);
  behold();
  spin = 6.2832 * fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(0.0671, 0.00584))));
  float tone = (gl_FrontFacing ? contrast(shine(project(point))) : 0.5) * (1.0 - own) * (1.0 - look.y);
  float pulse = signalAt(way);
  /* Un reflejo estrecho sigue la curva del bisel. Una segunda luz rasante
     separa los cantos oscuros sin aclarar el centro de las piezas. */
  vec3 eyeDir = normalize(vec3(-point.xy, EYE - point.z));
  float spec = max(0.0, dot(normal, normalize(lamp + eyeDir)));
  float rim = max(0.0, dot(normal, normalize(vec3(0.92, 0.38, 0.18))));
  float spark = satin * 0.66 * pow(spec, 64.0) + 0.3 * pow(rim, 12.0);
  color = print(tone, satin, pulse, spark);
}`;

/* Una arista es una cinta de ancho fijo en la pantalla, un poco por delante de
   sus dos caras. */
export const lineVertex = `${place}
out float own;

void main() {
  vec3 a = spot.xyz + turn * (place.xyz * spot.w);
  vec3 b = spot.xyz + turn * (side.xyz * spot.w);
  vec2 from = project(a);
  vec2 to = project(b);
  vec2 along = length(to - from) > 1e-4 ? normalize(to - from) : vec2(1.0, 0.0);
  float thick = max(0.5 / view.w, 0.39);
  float end = float(gl_VertexID & 1);
  float edge = float(gl_VertexID >> 1) * 2.0 - 1.0;
  own = place.w;
  vec2 at = mix(from, to, end) + thick * (along * (end - 0.5) + vec2(-along.y, along.x) * edge);
  gl_Position = seen(at, mix(a.z, b.z, end) + 0.8);
}`;

export const lineFragment = `
in float own;
uniform vec4 look;
${eye}
${screen}
out vec4 color;

void main() {
  float tone = (1.0 - own) * (1.0 - look.y);
  color = vec4(inkOf(bare(tone)), 1.0) * mix(0.96, 0.6, tone) * look.x;
}`;

export const sheetVertex = `
uniform vec4 view;
uniform vec4 sheet;

void main() {
  vec2 at = sheet.xy + sheet.zw * vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = vec4(2.0 * at - 1.0, 0.0, 1.0);
}`;

export const sheetFragment = `
uniform vec4 view;
uniform vec4 camera;
uniform vec2 corner;
uniform float phase;
uniform sampler2D map;
${rise}
out vec4 color;

void main() {
  color = texelFetch(map, ivec2(gl_FragCoord.xy - corner), 0) * settled(gl_FragCoord.y / view.z, phase);
}`;
export const sheetNames = ["view", "camera", "corner", "sheet", "phase", "map"] as const;
