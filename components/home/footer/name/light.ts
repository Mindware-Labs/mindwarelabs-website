import { inks } from "../../brain/shaders/inks";

export const lightNames = ["map", "size", "pointer", "front"] as const;

export const lightVertex = `
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0);
}`;

/* Cada trazo es un surco en V, como en una inscripción. No tiene color propio:
   la cara que mira a la lámpara es papel y la otra se cierra en tinta. */
export const lightFragment = `
uniform sampler2D map;
/* Ancho y alto del lienzo y medio grosor del trazo, en píxeles. */
uniform vec3 size;
/* Dónde está el puntero, a qué altura lleva la lámpara y cuánto manda. */
uniform vec4 pointer;
/* Lo que ha avanzado la luz, de 0 a 1. */
uniform float front;
${inks}
/* La lámpara de la página: arriba a la izquierda. */
const vec3 HOME = vec3(-0.53, 0.66, 0.53);
/* Lo más rasante que llega la luz. */
const float LOW = 1.75;
/* Ancho del frente, en anchos del lienzo. */
const float SOFT = 0.6;
/* Tinta de una letra sin tallar: una marca de agua. */
const float ASLEEP = 0.24;
/* Tinta de la cara en sombra, junto a la luz y lejos de ella. */
const float PALE = 0.54;
const float VIVID = 0.9;
/* Tinta del filo. */
const float RIM = 0.4;
out vec4 color;

/* Cuánta tinta admite la sombra, de 0 a 1, va en rich. */
vec3 inkOf(float tone, float rich) {
  vec3 tint = mix(mix(INK_SOFT, INK_DEEP, rich), INK_SOFT, smoothstep(0.1, 0.7, tone));
  return mix(tint, INK_PALE, smoothstep(0.7, 1.0, tone));
}

float awayAt(vec2 at) {
  return texture(map, at / size.xy).b;
}

/* Hacia dónde sube la pared y a qué distancia queda el eje. Los cuatro píxeles
   vecinos proponen su trazo, prolongado hasta aquí, y gana el más próximo. Así
   el fondo del surco y las uniones son una línea y no una franja. */
vec3 grooveAt(vec2 at) {
  vec2 corner = floor(at - 0.5);
  vec3 best = vec3(0.0, 0.0, 9.0);
  for (int i = 0; i < 4; i++) {
    /* Fuera del mapa se leen ceros, que serían el fondo de un surco. */
    vec2 cell = clamp(corner + vec2(float(i & 1), float(i >> 1)), vec2(0.0), size.xy - 1.0);
    vec3 seen = texelFetch(map, ivec2(cell), 0).rgb;
    vec2 side = seen.xy / max(seen.z, 1e-4);
    float away = seen.z + dot(at - cell - 0.5, side) / size.z;
    if (abs(away) < best.z) best = vec3(side * sign(away), abs(away));
  }
  return best;
}

/* De cerca, la lámpara alumbra desde el puntero. En reposo está tan lejos que
   llega igual a todas las letras. */
vec3 lampAt(vec2 at, float cut) {
  vec3 near = vec3((pointer.xy - at) / pointer.z, 1.0) * HOME.z;
  vec3 lamp = mix(HOME, near, pointer.w);
  lamp.xy *= cut * min(1.0, LOW * lamp.z / max(length(lamp.xy), 1e-4));
  return normalize(lamp);
}

/* El borde del surco hace sombra dentro de él. */
float openAt(vec2 at, float floor_, vec3 lamp, float cut) {
  float open = 1.0;
  float flat_ = length(lamp.xy);
  if (flat_ < 0.05) return open;
  for (int i = 1; i <= 10; i++) {
    float gone = 0.24 * float(i);
    float ray = floor_ + gone * lamp.z / flat_;
    if (ray > 0.0) break;
    float wall = -cut * max(0.0, 1.0 - awayAt(at + lamp.xy / flat_ * gone * size.z));
    open = min(open, 1.0 - clamp((wall - ray) * 5.0, 0.0, 1.0));
  }
  return open;
}

void main() {
  if (awayAt(gl_FragCoord.xy) > 1.0 + 1.5 / size.z) {
    color = vec4(0.0);
    return;
  }
  float cut = smoothstep(0.0, 1.0, (front * (1.0 + SOFT) - gl_FragCoord.x / size.x) / SOFT);
  /* El nombre sale de la luz, arriba a la izquierda, y gana tinta al alejarse. */
  float gone = (gl_FragCoord.x + size.y - gl_FragCoord.y) / (size.x + size.y);
  /* El filo mide un píxel, o algo más en las pantallas densas. */
  float edge = max(1.0 / size.z, 0.14);
  float rich = mix(0.18 + 0.62 * gone, 1.0, pointer.w);
  color = vec4(0.0);
  /* Ocho muestras por píxel, cada una en su fila y en su columna: un borde
     vertical tiene ocho pasos y no dos. */
  for (int i = 0; i < 8; i++) {
    vec2 at = gl_FragCoord.xy + vec2(float(i), float(i * 5 & 7)) / 8.0 - 0.4375;
    vec3 groove = grooveAt(at);
    float away = groove.z;
    float inside = clamp((1.0 - away) * size.z * 4.0 + 0.5, 0.0, 1.0);
    if (inside <= 0.0) continue;
    vec3 lamp = lampAt(at, cut);
    vec3 normal = normalize(vec3(-groove.xy * cut, 1.0));
    float open = openAt(at, -cut * max(0.0, 1.0 - away), lamp, cut);
    float tone = clamp((max(0.0, dot(normal, lamp)) * mix(0.55, 1.0, open) - 0.12) / 0.86, 0.0, 1.0);
    tone = mix(tone, smoothstep(0.0, 1.0, tone), 0.5);
    float ink = mix(mix(PALE, VIVID, rich), 0.06, pow(bare(tone), 0.8));
    /* Un filo tenue cierra la silueta por el lado de la luz. */
    ink = max(ink, RIM * clamp(1.5 - (1.0 - away) / edge, 0.0, 1.0));
    ink = mix(ASLEEP, ink, cut);
    color += vec4(mix(INK_PALE, inkOf(tone, rich), cut), 1.0) * ink * inside * 0.125;
  }
}`;
