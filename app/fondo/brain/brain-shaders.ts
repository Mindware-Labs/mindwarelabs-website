/* Shaders del cerebro del hero. Colores en sRGB de pantalla: el material no
   pasa por la conversión de espacio de color de three.

   Sobre blanco no hay brillo aditivo: la luz se dibuja con tinta. La cara en
   sombra lleva más tinta y más oscura; la iluminada, menos y más clara. La
   actividad satura el punto hacia el amatista y lo rodea de un halo lavanda. */

export const RIPPLE_SLOTS = 8;
export const SIGNAL_SLOTS = 5;

const shared = `
  /* Luz principal: arriba a la izquierda, del lado del texto. */
  const vec3 LIGHT = vec3(-0.46, 0.66, 0.59);
  const vec3 INK_SHADE = vec3(0.275, 0.118, 0.357);
  const vec3 INK_MID = vec3(0.478, 0.227, 0.557);
  const vec3 INK_PALE = vec3(0.733, 0.522, 0.839);
  const vec3 INK_VIVID = vec3(0.604, 0.298, 0.741);
  const vec3 INK_HALO = vec3(0.812, 0.659, 0.890);

  float depthAt(float z) {
    return smoothstep(-3.80, -2.62, z);
  }

  /* Presencia de una superficie: cuánto se ve según su profundidad y hacia
     dónde mira. La cara oculta queda como un eco tenue. */
  float presenceOf(float depth, float facing) {
    return mix(0.14, 1.0, depth * sqrt(depth)) * mix(0.3, 1.0, smoothstep(-0.5, 0.3, facing));
  }

  /* Tono de 0 (sombra) a 1 (luz) a partir de la normal en espacio de vista. */
  float toneOf(vec3 normalView) {
    return smoothstep(-0.35, 0.95, dot(normalView, LIGHT));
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
  uniform vec4 uRipples[${RIPPLE_SLOTS}];
  uniform vec2 uRippleShape[${RIPPLE_SLOTS}];
  uniform vec4 uLens;
  attribute vec4 aData;
  varying vec3 vInk;
  varying float vAlpha;
  varying float vSoft;
  varying float vCore;
  varying float vGlow;
  varying float vKind;
  ${shared}

  void main() {
    float seed = aData.x;
    float kind = aData.w;
    float node = step(0.5, kind);

    /* Actividad: frentes que recorren la corteza y un campo lento de fondo. */
    float energy = 0.0;
    for (int i = 0; i < ${RIPPLE_SLOTS}; i++) {
      float front = (distance(position, uRipples[i].xyz) - uRipples[i].w) / uRippleShape[i].x;
      energy += exp(-front * front) * uRippleShape[i].y;
    }
    float field = sin(position.x * 5.3 + uTime * 0.41)
      * sin(position.y * 4.6 - uTime * 0.33 + 1.7)
      * sin(position.z * 4.1 + uTime * 0.29 + 4.2);
    energy += smoothstep(0.28, 0.85, field) * 0.26;

    vec3 normalView = normalize(normalMatrix * normal);
    vec4 view = modelViewMatrix * vec4(position + normal * energy * 0.012, 1.0);
    vec4 clip = projectionMatrix * view;
    float depth = depthAt(view.z);
    float facing = normalView.z;

    /* Atención: el puntero despierta la zona que tiene debajo y la abomba
       apenas, como una lente. */
    vec2 toLens = (clip.xy / clip.w - uLens.xy) * vec2(uLens.w, 1.0);
    float lens = uLens.z * exp(-dot(toLens, toLens) / 0.034) * depth * smoothstep(-0.2, 0.4, facing);
    clip.xy += toLens / vec2(uLens.w, 1.0) * lens * 0.07 * clip.w;
    float excited = clamp(energy + lens * 0.3, 0.0, 1.0);

    float lit = toneOf(normalView);
    float exposure = aData.z;
    vec3 ink = inkOf(lit, exposure, depth);
    /* Variación mínima de tinta entre partículas: evita el color plano. */
    ink *= 0.94 + seed * 0.12;
    vInk = mix(ink, INK_VIVID, excited * 0.85);

    float presence = presenceOf(depth, facing) * mix(0.8, 1.0, exposure);
    /* El contorno se entinta: la silueta se lee como un trazo. */
    presence *= 1.0 + pow(1.0 - abs(facing), 3.0) * 0.35;

    /* Foco en el primer plano; el fondo se desenfoca y se aclara. */
    float blur = smoothstep(0.3, 0.85, 0.82 - depth);
    float base = mix(0.0030, 0.0064, depth) * aData.y * mix(1.08, 0.9, lit);
    float size = uHeight * (base * (1.0 + excited * mix(0.25, 0.42, node) + lens * 0.3) + blur * 0.0016);
    float drawn = max(size, 1.5);
    float coverage = (size * size) / (drawn * drawn);

    vGlow = excited * node * depth;
    float spread = 1.0 + vGlow * 1.6;
    vCore = 1.0 / spread;
    vSoft = max(blur, clamp(1.6 / drawn, 0.0, 1.0) * 0.6);
    vKind = kind;
    vAlpha = min(1.0, presence * coverage * mix(0.72, 0.95, node) * mix(1.0, 0.62, blur) * (1.0 + excited * 0.5));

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
  varying float vKind;
  ${shared}

  void main() {
    float radius = length(gl_PointCoord * 2.0 - 1.0);
    float inner = radius / vCore;
    float edge = mix(0.26, 0.98, vSoft);
    float core = 1.0 - smoothstep(1.0 - edge, 1.0, inner);
    /* El terminal de una traza es un anillo, como en el símbolo. */
    float ring = core * smoothstep(0.36, 0.6, inner);
    core = mix(core, ring, step(2.5, vKind));

    float halo = 1.0 - smoothstep(0.0, 1.0, radius);
    halo = halo * halo * vGlow * 0.3;
    float ink = core * vAlpha;
    float alpha = ink + halo * (1.0 - ink);
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(mix(INK_HALO, vInk, ink / alpha), alpha);
  }
`;

export const ribbonsVertex = `
  uniform vec2 uResolution;
  uniform float uPixelRatio;
  uniform vec4 uSignals[${SIGNAL_SLOTS}];
  attribute vec3 aPrevious;
  attribute vec3 aNext;
  attribute vec3 aNormal;
  attribute vec4 aParam;
  varying vec3 vInk;
  varying float vAlpha;
  varying float vEdge;
  varying float vHalf;
  ${shared}

  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vec4 clip = projectionMatrix * view;
    vec4 clipPrevious = projectionMatrix * modelViewMatrix * vec4(aPrevious, 1.0);
    vec4 clipNext = projectionMatrix * modelViewMatrix * vec4(aNext, 1.0);
    vec2 direction = (clipNext.xy / clipNext.w - clipPrevious.xy / clipPrevious.w) * uResolution;
    vec2 across = vec2(-direction.y, direction.x) / max(length(direction), 0.0001);

    /* Señales: cabeza nítida y cola que se apaga a lo largo de la traza. */
    float pulse = 0.0;
    for (int i = 0; i < ${SIGNAL_SLOTS}; i++) {
      float same = 1.0 - step(0.5, abs(aParam.z - uSignals[i].x));
      float behind = uSignals[i].y - aParam.y;
      float tail = behind >= 0.0 ? exp(-behind / uSignals[i].z) : exp(behind / (uSignals[i].z * 0.06));
      pulse += same * tail * uSignals[i].w;
    }
    pulse = min(pulse, 1.0);

    vec3 normalView = normalize(normalMatrix * aNormal);
    float depth = depthAt(view.z);
    float presence = presenceOf(depth, normalView.z);
    float lit = toneOf(normalView);
    vInk = mix(mix(INK_SHADE, INK_MID, lit), INK_VIVID, pulse);
    /* La traza se detiene al borde del anillo de su terminal. */
    float cap = smoothstep(0.010, 0.017, (1.0 - aParam.y) * aParam.w);
    vAlpha = presence * mix(0.5, 1.0, pulse) * cap;

    vHalf = (mix(0.4, 0.7, depth) + pulse * 0.7) * uPixelRatio;
    float reach = vHalf + 1.0;
    vEdge = aParam.x * reach;
    clip.xy += across * aParam.x * reach * 2.0 / uResolution * clip.w;
    gl_Position = clip;
  }
`;

export const ribbonsFragment = `
  varying vec3 vInk;
  varying float vAlpha;
  varying float vEdge;
  varying float vHalf;

  void main() {
    float coverage = clamp(vHalf + 0.5 - abs(vEdge), 0.0, 1.0) * min(1.0, vHalf * 2.0);
    float alpha = coverage * vAlpha;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(vInk, alpha);
  }
`;

/* Cabeza de cada señal: una cuenta de tinta con su halo. */
export const sparksVertex = `
  uniform float uHeight;
  attribute float aGain;
  varying float vGain;
  ${shared}

  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    float depth = depthAt(view.z);
    vGain = aGain * mix(0.25, 1.0, depth);
    gl_PointSize = max(4.0, uHeight * mix(0.016, 0.027, depth));
    gl_Position = projectionMatrix * view;
  }
`;

export const sparksFragment = `
  varying float vGain;
  ${shared}

  void main() {
    float radius = length(gl_PointCoord * 2.0 - 1.0);
    float core = 1.0 - smoothstep(0.2, 0.34, radius);
    float halo = 1.0 - smoothstep(0.0, 1.0, radius);
    halo = halo * halo * 0.5;
    float alpha = (core + halo * (1.0 - core)) * vGain;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(mix(INK_HALO, INK_VIVID, core / max(core + halo, 0.0001)), alpha);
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
