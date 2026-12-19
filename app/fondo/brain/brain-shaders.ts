/* Shaders del cerebro del hero. Colores en sRGB de pantalla: el material no
   pasa por la conversión de espacio de color de three.

   Sobre blanco no hay brillo aditivo: la luz se dibuja con tinta. La cara en
   sombra lleva más tinta y más oscura; la iluminada, menos y más clara. La
   actividad satura el punto hacia el amatista y lo rodea de un halo lavanda. */

const shared = `
  /* Luz principal: arriba a la izquierda, del lado del texto. */
  const vec3 LIGHT = vec3(-0.46, 0.66, 0.59);
  const vec3 INK_SHADE = vec3(0.21, 0.073, 0.30);
  const vec3 INK_MID = vec3(0.43, 0.16, 0.56);
  const vec3 INK_PALE = vec3(0.733, 0.522, 0.839);
  const vec3 INK_VIVID = vec3(0.52, 0.085, 0.91);
  const vec3 INK_HALO = vec3(0.812, 0.659, 0.890);

  float depthAt(float z) {
    return smoothstep(-3.68, -2.79, z);
  }

  /* Presencia de una superficie: cuánto se ve según su profundidad y hacia
     dónde mira. La cara oculta queda como un eco tenue. */
  float presenceOf(float depth, float facing) {
    return mix(0.10, 1.0, depth) * mix(0.35, 1.0, smoothstep(-0.55, 0.1, facing));
  }

  /* Tono de 0 (sombra) a 1 (luz) a partir de la normal en espacio de vista. */
  float toneOf(vec3 normalView) {
    return smoothstep(-0.35, 0.95, dot(normalView, LIGHT));
  }

  /* Atención: el puntero abomba apenas la zona que tiene debajo, como una
     lente. Devuelve la intensidad y desplaza la posición en pantalla. */
  float lensOf(vec4 lens, float depth, float facing, inout vec4 clip) {
    vec2 toLens = (clip.xy / clip.w - lens.xy) * vec2(lens.w, 1.0);
    float amount = lens.z * exp(-dot(toLens, toLens) / 0.034) * depth * smoothstep(-0.2, 0.4, facing);
    clip.xy += toLens / vec2(lens.w, 1.0) * amount * 0.07 * clip.w;
    return amount;
  }

  vec3 inkOf(float lit, float exposure, float depth) {
    float tone = lit * mix(0.3, 1.0, exposure);
    vec3 ink = mix(INK_SHADE, INK_MID, smoothstep(0.05, 0.62, tone));
    ink = mix(ink, INK_PALE, smoothstep(0.62, 1.0, tone) * 0.62);
    return mix(INK_PALE, ink, mix(0.4, 1.0, depth));
  }
`;

export const particlesVertex = `
  uniform float uHeight;
  uniform float uTime;
  uniform vec4 uAge;
  uniform vec4 uLens;
  attribute vec4 aArrival;
  attribute vec4 aData;
  varying vec3 vInk;
  varying float vAlpha;
  varying float vSoft;
  varying float vCore;
  varying float vGlow;
  varying float vFlash;
  varying float vKind;
  ${shared}

  void main() {
    float seed = aData.x;
    float kind = aData.w;
    float node = step(0.5, kind);

    /* Un destello breve deja una estela más lenta en los puntos vecinos.
       Los granos reaccionan con pequeños desfases dentro de cada grupo. */
    float energy = 0.0;
    float glint = 0.0;
    for (int i = 0; i < 4; i++) {
      float delay = aArrival[i];
      if (delay >= 1.0 || uAge[i] > 2.5) continue;
      float tap = step(2.0, float(i));
      float age = uAge[i] - delay * mix(1.48, 1.08, tap) - 0.09 * seed;
      float gain = (1.0 - smoothstep(0.53, 1.0, delay)) * (1.0 + 0.27 * tap);
      float envelope = smoothstep(0.0, 0.16, age) * (1.0 - smoothstep(0.21, 0.87, age));
      energy += gain * envelope * (0.76 + 0.34 * seed);
      glint += gain * smoothstep(0.0, 0.09, age) * (1.0 - smoothstep(0.12, 0.40, age));
    }
    glint = min(1.0, glint) * node * smoothstep(0.28, 0.86, seed);
    /* El acento de color sigue al pulso en primer plano. La luz de
       reposo y la lente del puntero conservan su intensidad. */
    float accent = smoothstep(0.18, 0.95, energy);
    float field = sin(position.x * 5.3 + uTime * 0.41)
      * sin(position.y * 4.6 - uTime * 0.33 + 1.7)
      * sin(position.z * 4.1 + uTime * 0.29 + 4.2);
    energy = min(1.0, energy + smoothstep(0.28, 0.85, field) * 0.16);

    vec3 normalView = normalize(normalMatrix * normal);
    vec4 view = modelViewMatrix * vec4(position + normal * (energy * 0.014 + glint * 0.007), 1.0);
    vec4 clip = projectionMatrix * view;
    float depth = depthAt(view.z);
    /* El tronco se recoge hacia el centro y necesita luz propia. */
    depth = max(depth, 0.82 * (1.0 - smoothstep(-0.43, -0.31, position.y)));
    float facing = normalView.z;

    float lens = lensOf(uLens, depth, facing, clip);
    float excited = clamp(energy + lens * 0.3, 0.0, 1.0);

    float lit = toneOf(normalView);
    float exposure = aData.z;
    vec3 ink = inkOf(lit, exposure, depth);
    /* Variación mínima de tinta entre partículas: evita el color plano. */
    ink *= 0.94 + seed * 0.12;
    vInk = mix(ink, INK_VIVID, excited * 0.93);
    accent *= depth * smoothstep(-0.2, 0.4, facing) * (1.0 - lens * 0.45);
    vInk = mix(vInk, vec3(0.49, 0.04, 1.0), accent * 0.65);
    vInk = mix(vInk, vec3(0.68, 0.10, 1.0), glint);

    vFlash = glint * smoothstep(0.72, 0.96, seed) * depth;
    float presence = presenceOf(depth, facing) * mix(0.82, 1.0, exposure);
    /* El contorno se entinta: la silueta se lee como un trazo. */
    presence *= 1.0 + pow(1.0 - abs(facing), 3.0) * 0.35;

    /* Foco en el primer plano; el fondo se desenfoca y se aclara. */
    float blur = smoothstep(0.3, 0.85, 0.82 - depth);
    float base = mix(0.0043, 0.0066, depth) * aData.y * mix(1.15, 0.82, lit * exposure);
    base *= 1.0 + 0.07 * (1.0 - smoothstep(-0.47, -0.36, position.y));
    float scale = 1.0 + excited * mix(0.22, 0.36, node) + glint * 0.54 + lens * 0.21 + accent * 0.08;
    float size = uHeight * min(0.0115, base * scale + blur * 0.0016);
    float drawn = max(size, 1.5);
    float coverage = (size * size) / (drawn * drawn);

    vGlow = min(1.0, (excited * 0.64 + accent * 0.18) * node + glint) * depth;
    float spread = 1.0 + node * 2.6 + vFlash * 1.6;
    vCore = 1.0 / spread;
    vSoft = max(blur, clamp(1.6 / drawn, 0.0, 1.0) * 0.6);
    vKind = kind;
    vAlpha = min(1.0, presence * coverage * mix(0.85, 1.0, node) * mix(1.0, 0.62, blur) * (1.0 + excited * 0.22));

    gl_PointSize = drawn * spread;
    gl_Position = clip;
  }
`;

export const particlesFragment = `
  varying vec3 vInk;
  varying float vAlpha;
  varying float vSoft;
  varying float vCore;
  varying float vGlow;
  varying float vFlash;
  varying float vKind;
  ${shared}

  void main() {
    float radius = length(gl_PointCoord * 2.0 - 1.0);
    float inner = radius / vCore;
    float edge = mix(0.17, 0.88, vSoft);
    float core = 1.0 - smoothstep(1.0 - edge, 1.0, inner);

    float halo = 1.0 - smoothstep(0.0, 1.0, radius);
    halo = halo * halo * (vGlow * 0.31 + step(0.5, vKind) * vAlpha * 0.27);
    float ink = core * vAlpha;
    float alpha = ink + halo * (1.0 - ink);
    if (alpha < 0.004) discard;
    vec3 coreColor = mix(vInk, vec3(1.0, 0.96, 1.0), vFlash * (1.0 - smoothstep(0.1, 0.62, inner)));
    vec3 haze = mix(vInk, INK_HALO, 0.32 + 0.33 * vGlow);
    gl_FragColor = vec4(mix(haze, coreColor, ink / alpha), alpha);
  }
`;

/* Sombra de contacto: una elipse suave bajo la pieza, que levita. Un solo
   plano evita acumular capas casi transparentes, que en 8 bits agrisan. */
export const shadowVertex = `
  varying vec2 vUv;

  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const shadowFragment = `
  uniform float uStrength;
  varying vec2 vUv;

  void main() {
    float distanceSq = dot(vUv, vUv);
    float falloff = exp(-distanceSq * 3.4) * (1.0 - smoothstep(0.55, 1.0, distanceSq));
    /* Tramado mínimo contra las bandas del degradado. */
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(0.322, 0.145, 0.400, falloff * uStrength + grain / 255.0 * step(0.02, falloff));
  }
`;
