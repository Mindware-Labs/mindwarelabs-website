/* Segunda pasada: el grano. Colores en sRGB de pantalla: el material no pasa
   por la conversión de espacio de color de three.

   Sobre blanco no hay brillo aditivo: la luz se dibuja con tinta, como en un
   grabado de puntos. En sombra y en los surcos el grano es más grande y
   oscuro. En las crestas iluminadas se afina y deja ver el papel. */

import { CHANNELS, GRAINS, PULSE_LIFE } from "../scene/config";
import { formation } from "./formation";
import { surface } from "./surface";

const varyings = `
  varying vec3 vInk;
  varying float vAlpha;
  varying float vDiameter;
  varying float vSpread;
  varying float vHalo;
  varying float vGloss;
`;

export const grainsVertex = `
  uniform float uHeight;
  uniform float uTime;
  uniform vec4 uAge;
  uniform vec3 uLens;
  uniform vec3 uLight;
  uniform sampler2D uArrival;
  ${varyings}
  ${surface}
  ${formation}

  /* Los tonos de la página: el surco queda entre el morado y la amatista del
     botón, y la cresta llega a ciruela 300. */
  const vec3 INK_DEEP = vec3(0.420, 0.190, 0.500);
  const vec3 INK_MID = vec3(0.530, 0.272, 0.612);
  const vec3 INK_SOFT = vec3(0.678, 0.455, 0.765);
  const vec3 INK_PALE = vec3(0.757, 0.565, 0.835);
  const vec3 PULSE_FRONT = vec3(0.60, 0.16, 0.86);
  const vec3 PULSE_TRAIL = vec3(0.70, 0.34, 0.84);

  vec4 hash(uint n) {
    uvec4 v = uvec4(n, n ^ 0x9e3779b9u, n * 0x85ebca6bu, n + 0x6d2b79f5u);
    v = v * 1664525u + 1013904223u;
    v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
    v ^= v >> 16u;
    v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
    return vec4(v) / 4294967295.0;
  }

  void hide() {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 1.0;
  }

  void main() {
    int id = gl_VertexID / ${GRAINS};
    int grain = gl_VertexID - id * ${GRAINS};
    ivec2 texel = texelOf(id);
    vec4 surfaceNormal = texelFetch(uNormal, texel, 0);
    vec3 normal = surfaceNormal.xyz;
    vec3 normalView = normalize(normalMatrix * normal);
    float facing = normalView.z;
    /* La cara oculta no llega a rasterizarse. */
    if (facing < -0.12) { hide(); return; }

    vec4 sampled = texelFetch(uPosition, texel, 0);
    float height = sampled.w;
    vec4 random = hash(uint(gl_VertexID));
    float neuron = grain == 0 ? step(0.90, surfaceNormal.w) * smoothstep(0.45, 0.75, height) * smoothstep(0.16, 0.42, facing) : 0.0;

    /* El ángulo áureo reparte el grano en el plano tangente de la muestra. */
    float side = normal.z < 0.0 ? -1.0 : 1.0;
    float a = -1.0 / (side + normal.z);
    float b = normal.x * normal.y * a;
    vec3 tangent = vec3(1.0 + side * normal.x * normal.x * a, side * b, -side * normal.x);
    vec3 bitangent = vec3(b, side + normal.y * normal.y * a, -normal.y);
    float angle = surfaceNormal.w * 6.2832 + float(grain) * 2.39996 + random.x * 0.7;
    float radius = 0.0104 * sqrt((float(grain) + random.y) / ${GRAINS}.0);
    vec3 local = sampled.xyz
      + (tangent * cos(angle) + bitangent * sin(angle)) * radius
      + normal * ((random.z - 0.5) * 0.0035 + neuron * 0.004);

    /* Llega deprisa y frena hasta posarse. */
    float landed = uForm < 1.0 ? landing(sampled.xyz, random.w) : 1.0;
    float away = pow(1.0 - landed, 3.0);
    if (away > 0.0) local = adrift(local, random.xyz, away);

    /* Impulsos: un frente breve y una estela más lenta. */
    vec4 arrival = texelFetch(uArrival, texel, 0);
    float front = 0.0;
    float trail = 0.0;
    for (int i = 0; i < ${CHANNELS}; i++) {
      float delay = arrival[i];
      if (delay >= 1.0 || uAge[i] > ${PULSE_LIFE}) continue;
      float tap = step(2.0, float(i));
      float age = uAge[i] - delay * mix(1.6, 1.15, tap) - 0.17 * random.w * random.w;
      float gain = 1.0 - smoothstep(0.42, 0.98, delay);
      front += gain * smoothstep(0.0, 0.10, age) * (1.0 - smoothstep(0.10, 0.42, age));
      trail += gain * smoothstep(0.02, 0.20, age) * (1.0 - smoothstep(0.25, 1.15, age));
    }
    front = min(front, 1.0);
    trail = min(trail, 1.0);

    /* Respiración: una marea lenta de actividad de fondo. */
    float tide = sin(local.x * 5.3 + uTime * 0.41)
      * sin(local.y * 4.6 - uTime * 0.33 + 1.7)
      * sin(local.z * 4.1 + uTime * 0.29 + 4.2);
    tide = smoothstep(0.2, 0.9, tide);

    vec4 view = modelViewMatrix * vec4(local + normal * (front * 0.011 + trail * 0.003), 1.0);
    vec4 clip = projectionMatrix * view;

    /* El puntero abomba apenas la zona que tiene debajo, como una lente. */
    vec2 toLens = clip.xy / clip.w - uLens.xy;
    float lens = uLens.z * exp(-dot(toLens, toLens) / 0.036);
    clip.xy += toLens * lens * 0.075 * clip.w;

    /* Luz principal con caída envolvente, relleno desde abajo y la
       oclusión propia del surco. */
    float key = smoothstep(-0.30, 0.98, dot(normalView, uLight));
    float fill = 0.12 * max(0.0, dot(normalView, vec3(0.62, -0.5, 0.6)));
    float cavity = mix(0.20, 1.0, smoothstep(0.02, 0.80, height));
    float tone = clamp((key * 0.92 + fill + 0.06) * cavity + lens * 0.10, 0.0, 1.0);

    vec3 ink = mix(INK_DEEP, INK_MID, smoothstep(0.08, 0.34, tone));
    ink = mix(ink, INK_SOFT, smoothstep(0.34, 0.58, tone));
    ink = mix(ink, INK_PALE, smoothstep(0.58, 0.88, tone));
    /* Contraluz orquídea en el borde de la pieza. */
    float rim = 1.0 - smoothstep(0.0, 0.42, facing);
    ink = mix(ink, vec3(0.580, 0.318, 0.667), rim * 0.45);
    /* Perspectiva aérea: lo más alejado pierde algo de tinta. */
    ink = mix(ink, INK_SOFT, 0.16 * smoothstep(-3.05, -3.62, view.z));
    ink *= 0.93 + random.w * 0.14;
    ink = mix(ink, vec3(0.440, 0.200, 0.520), neuron * 0.75);
    ink = mix(ink, PULSE_TRAIL, max(trail * 0.72, tide * 0.22));
    /* El frente enciende las crestas y conserva la sombra del surco. */
    ink = mix(ink, PULSE_FRONT * mix(0.62, 1.0, smoothstep(0.0, 0.4, tone)), front * 0.9);
    vInk = ink;

    float grainSize = mix(0.0060, 0.0021, smoothstep(0.06, 0.62, tone)) * (0.56 + 0.95 * pow(random.y, 5.0) + 0.22 * random.x);
    float neuronSize = 0.0078 + 0.0085 * random.x * random.x * random.x;
    float world = mix(grainSize, neuronSize, neuron);
    world *= 1.0 + front * mix(0.42, 0.40, neuron) + trail * 0.14 + tide * 0.08 + lens * 0.18;
    float size = uHeight * 0.5 * projectionMatrix[1][1] * world / -view.z;

    /* Los granos menores que un píxel conservan su área al moverse. */
    vDiameter = max(size, 1.15);
    float coverage = (size * size) / (vDiameter * vDiameter);
    float edge = smoothstep(-0.12, 0.10, facing);
    /* El grano nace transparente y no se corta en el borde del lienzo. */
    vec2 margin = abs(clip.xy / clip.w);
    float presence = smoothstep(0.0, 0.58, landed)
      * mix(1.0, 1.0 - smoothstep(0.58, 0.98, length(margin)), min(1.0, away * 12.0));
    vAlpha = presence * edge * coverage * mix(mix(1.0, 0.90, tone), 1.0, max(neuron, front));
    vGloss = neuron * (0.82 + 0.18 * key);
    vHalo = presence * neuron * edge * (0.10 + 0.30 * front + 0.16 * trail);
    vSpread = vDiameter + 1.4 + neuron * vDiameter * (1.1 + 1.3 * max(front, trail * 0.6));
    gl_PointSize = vSpread;
    gl_Position = clip;
  }
`;

export const grainsFragment = `
  ${varyings}

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    float edge = sqrt(r2) * vSpread - vDiameter;
    float ink = (1.0 - smoothstep(-1.04, 1.04, edge)) * vAlpha;
    /* Solo las neuronas llevan halo y volumen propio. */
    if (vGloss <= 0.0) {
      if (ink < 0.004) discard;
      gl_FragColor = vec4(vInk, ink);
      return;
    }
    float halo = exp(-4.2 * r2) * (1.0 - smoothstep(0.7, 1.0, r2)) * vHalo;
    float alpha = ink + halo * (1.0 - ink);
    if (alpha < 0.004) discard;
    vec3 haze = mix(vInk, vec3(0.75, 0.48, 0.97), 0.3);
    vec2 local = p * (vSpread / vDiameter);
    vec3 core = vInk * (1.0 - 0.34 * clamp(local.x + local.y, 0.0, 1.0));
    vec2 highlight = local + vec2(0.28, 0.35);
    vec2 bounce = local - vec2(0.36, 0.48);
    float shine = exp(-13.0 * dot(highlight, highlight)) + 0.24 * exp(-6.0 * dot(bounce, bounce));
    core = mix(core, vec3(1.0, 0.97, 1.0), min(1.0, shine) * vGloss);
    gl_FragColor = vec4(mix(haze, core, ink / alpha), alpha);
  }
`;
