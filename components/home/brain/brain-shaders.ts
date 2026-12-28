/* Shaders del cerebro del hero. Colores en sRGB de pantalla: el material no
   pasa por la conversión de espacio de color de three.

   Sobre blanco no hay brillo aditivo: la luz se dibuja con tinta. La cara en
   sombra lleva más tinta y más oscura; la iluminada, menos y más clara. La
   actividad satura el punto hacia el amatista y lo rodea de un halo lavanda. */

const lighting = `
  /* Luz principal: arriba a la izquierda, del lado del texto. */
  const vec3 LIGHT = vec3(-0.46, 0.66, 0.59);
  const vec3 INK_SHADE = vec3(0.153, 0.049, 0.255);
  const vec3 INK_MID = vec3(0.43, 0.11, 0.6);
  const vec3 INK_PALE = vec3(0.73, 0.59, 0.98);
  /* Las de shaders/inks.ts: la nube releva al cerebro del hero. */
  const vec3 BRAIN_SHADE = vec3(0.420, 0.190, 0.500);
  const vec3 BRAIN_MID = vec3(0.530, 0.272, 0.612);
  const vec3 BRAIN_PALE = vec3(0.757, 0.565, 0.835);
  const vec3 INK_VIVID = vec3(0.45, 0.012, 0.98);

  float depthAt(float z) {
    return smoothstep(-3.8, -2.91, z);
  }

  /* Presencia de una superficie: cuánto se ve según su profundidad y hacia
     dónde mira. La cara oculta queda como un eco tenue. */
  float presenceOf(float depth, float facing) {
    float layer = mix(0.065, 1.0, mix(depth, depth * depth, 0.11));
    return layer * mix(0.16, 1.0, smoothstep(-0.38, 0.28, facing));
  }

  /* Tono de 0 (sombra) a 1 (luz) a partir de la normal en espacio de vista. */
  float toneOf(vec3 normalView) {
    return smoothstep(-0.35, 0.95, dot(normalView, LIGHT));
  }

  /* Atención: el puntero abomba apenas la zona que tiene debajo, como una
     lente. Devuelve la intensidad y desplaza la posición en pantalla. */
  float lensOf(vec4 lens, float depth, float facing, inout vec4 clip) {
    vec2 toLens = (clip.xy / clip.w - lens.xy) * vec2(lens.w, 1.0) * uZoom;
    float amount = lens.z * exp(-dot(toLens, toLens) / 0.034) * depth * smoothstep(-0.2, 0.4, facing);
    clip.xy += toLens / vec2(lens.w, 1.0) / uZoom * amount * 0.07 * clip.w;
    return amount;
  }

  vec3 inkOf(float lit, float exposure, float depth) {
    float tone = mix(lit, exposure, 0.64);
    vec3 ink = mix(BRAIN_SHADE, BRAIN_MID, smoothstep(0.12, 0.69, tone));
    ink = mix(ink, BRAIN_PALE, smoothstep(0.56, 1.0, tone) * 0.86);
    return mix(BRAIN_PALE, ink, mix(0.18, 1.0, depth));
  }
`;

const particleVaryings = `
  varying vec3 vInk;
  varying float vAlpha;
  varying float vDiameter;
  varying float vSpread;
  varying float vHalo;
  varying float vFlash;
  varying float vTone;
`;

export const particlesVertex = `
  uniform float uHeight;
  uniform float uTime;
  uniform vec4 uAge;
  uniform vec4 uLens;
  /* Alto de la ventana frente al del recuadro que ocupa la pieza. */
  uniform float uZoom;
  uniform sampler2DArray uPlace;
  uniform sampler2DArray uGrains;
  uniform vec2 uForms;
  uniform float uMix;
  uniform float uFade;
  uniform float uGrain;
  uniform vec3 uBurst;
  uniform mat4 uFormView;
  uniform float uDive;
  attribute vec4 aArrival;
  attribute vec4 aData;
  ${particleVaryings}
  ${lighting}

  /* Cinta: cada hilo guarda su posición a lo largo y su lugar en el haz. */
  vec3 ribbon(vec3 thread) {
    float x = thread.x, across = thread.y - 0.5;
    float t = uTime * 0.32;
    float turn = x * 0.95 + t * 0.7 + 0.5;
    float body = 0.2 + 0.46 * (0.5 + 0.5 * sin(x * 0.8 - t * 0.5));
    float y = 0.2 * sin(x * 1.35 + t) + 0.08 * sin(x * 2.9 - t * 1.3 + across * 2.0);
    return vec3(x, y + across * body * cos(turn), across * body * sin(turn) * 1.3 + 0.12 * cos(x * 1.7 + t));
  }

  /* Punto de una forma: posición, tono y grano. */
  uniform float uDark;
  void formAt(float index, out vec3 spot, out float tone, out float grain) {
    ivec3 cell = ivec3(gl_VertexID % 512, gl_VertexID / 512, int(index));
    vec4 place = texelFetch(uPlace, cell, 0);
    spot = place.xyz;
    tone = place.w;
    grain = texelFetch(uGrains, cell, 0).r;
    if (cell.z == 5) spot = ribbon(spot);
  }

  void main() {
    float seed = aData.x;
    float node = aData.w;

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

    /* Tránsito. Cada partícula sale con su propio retraso y se abre en
       remolino a mitad de camino antes de ocupar su nuevo sitio. */
    float order = 0.62 * fract(seed * 7.31) + 0.38 * clamp(position.x + 0.5, 0.0, 1.0);
    /* De suelto a junto (6 y 1) las piezas viajan enteras, sin deshacerse. */
    float whole = step(5.5, max(uForms.x, uForms.y)) * step(0.5, min(uForms.x, uForms.y));
    order = mix(order, 0.5 + 0.06 * (seed - 0.5), whole);
    float step1 = clamp(uMix * 1.7 - order * 0.7, 0.0, 1.0);
    float go = step1 * step1 * (3.0 - 2.0 * step1);
    vec2 toBrain = vec2(1.0) - step(0.5, uForms);
    float brain = mix(toBrain.x, toBrain.y, go);
    vec3 spotA = vec3(0.0), spotB = vec3(0.0);
    float toneA = 0.5, toneB = 0.5, grainA = 0.5, grainB = 0.5;
    if (toBrain.x < 0.5) formAt(uForms.x, spotA, toneA, grainA);
    if (toBrain.y < 0.5) formAt(uForms.y, spotB, toneB, grainB);
    /* Diseño y Entrega (2 y 4) se dibujan en tinta: en el tema oscuro la
       arista pasa a ser lo más claro, como en su imagen fija. */
    vec2 inked = (step(abs(uForms - 2.0), vec2(0.5)) + step(abs(uForms - 4.0), vec2(0.5))) * uDark;
    toneA = mix(toneA, 1.0 - toneA, inked.x);
    toneB = mix(toneB, 1.0 - toneB, inked.y);
    vec4 viewA = toBrain.x > 0.5 ? view : uFormView * vec4(spotA, 1.0);
    vec4 viewB = toBrain.y > 0.5 ? view : uFormView * vec4(spotB, 1.0);
    float air = sin(3.14159 * go) * (1.0 - 0.9 * whole);
    vec4 still = view;
    view = mix(viewA, viewB, go);
    float swirl = seed * 6.2832 + view.y * 4.0;
    view.xyz += air * vec3(cos(swirl), sin(swirl * 1.31) * 0.8, sin(swirl)) * (0.02 + 0.09 * fract(seed * 13.7));
    float formTone = mix(toneA, toneB, go);
    float formGrain = mix(grainA, grainB, go);

    /* Inmersión: la nube se abre desde su centro y viene hacia la cámara. */
    float near = 1.0;
    if (uDive > 0.0) {
      vec3 ray = view.xyz - vec3(0.05, 0.046, -3.25);
      float open = uDive * uDive * (0.7 + 0.9 * fract(seed * 17.3));
      float spin = open * 1.1;
      ray.xy = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * ray.xy;
      view.xyz = vec3(0.05, 0.046, -3.25) + ray * (1.0 + open * 3.4);
      view.z += uDive * 0.5 + open * 2.6;
      near = min(5.0, 3.25 / max(0.2, -view.z));
    }

    vec4 clip = projectionMatrix * view;
    float passing = uDive > 0.0 ? smoothstep(0.25, 0.9, -view.z) : 1.0;
    view = mix(view, still, step(0.999, brain));
    float depth = depthAt(view.z);
    /* El tronco se recoge hacia el centro y necesita luz propia. */
    depth = max(depth, 0.82 * (1.0 - smoothstep(-0.43, -0.31, position.y)));
    float facing = normalView.z;

    float lens = lensOf(uLens, mix(0.8, depth, brain), mix(1.0, facing, brain), clip);

    /* Pulsación sobre una forma: una onda corta que la atraviesa. */
    vec2 fromBurst = (clip.xy / clip.w - uBurst.xy) * vec2(uLens.w, 1.0) * uZoom;
    float reach = length(fromBurst);
    float wave = exp(-pow((reach - uBurst.z * 1.5) * 5.5, 2.0)) * exp(-uBurst.z * 2.4) * (1.0 - brain);
    clip.xy += fromBurst / max(reach, 0.02) / vec2(uLens.w, 1.0) / uZoom * wave * 0.13 * clip.w;
    float excited = clamp(energy + lens * 0.3, 0.0, 1.0);

    float lit = toneOf(normalView);
    float exposure = aData.z;
    float front = depth * smoothstep(-0.2, 0.4, facing);
    accent *= front * (1.0 - lens * 0.45);

    /* La luz interior persiste entre impulsos. Está en coordenadas del
       modelo para que acompañe el giro y se disipe antes del contorno. */
    vec3 offset = (position - vec3(0.26, 0.045, 0.31)) * vec3(4.0, 5.2, 4.25);
    float innerLight = exp(-dot(offset, offset)) * front;
    float glow = min(1.0, excited * 0.67 + accent * 0.33 + innerLight * 0.94);
    vec3 ink = inkOf(lit, exposure, depth) * (0.96 + seed * 0.08);
    /* Los nodos conservan un centro violeta incluso en las crestas. */
    ink = mix(ink, vec3(0.35, 0.08, 0.605), node * front * (0.17 + 0.29 * lit));
    vInk = mix(ink, INK_VIVID, glow * (0.78 + 0.22 * exposure));
    vInk = mix(vInk, vec3(0.32, 0.075, 1.0), (glint * 0.3 + accent * 0.7) * front);
    float formLight = clamp(formTone + (seed - 0.5) * 0.1, 0.0, 1.0);
    vec3 formInk = mix(mix(INK_SHADE, INK_MID, smoothstep(0.05, 0.5, formLight)), vec3(0.6, 0.34, 0.84), smoothstep(0.5, 1.0, formLight));
    formInk = mix(formInk, INK_VIVID, clamp(lens * 0.6 + wave * 0.9, 0.0, 1.0));
    vInk = mix(formInk, vInk, brain);
    vTone = mix(formLight, max(mix(lit, exposure, 0.5), glow), brain);
    float highlight = smoothstep(0.63, 0.91, seed) * (glint * 1.3 + glow * 1.15);
    vFlash = min(1.0, node * depth * (0.79 + 0.21 * lit * exposure + highlight));

    float presence = presenceOf(depth, facing);
    /* Reforzar el perfil donde la superficie se ve de canto. */
    presence *= 2.0 - smoothstep(0.0, 0.5, abs(facing));
    float base = mix(0.0035, 0.0056, depth) * aData.y;
    base *= mix(1.12, 0.73, exposure) * mix(0.87, 1.42, node);
    base *= 1.0 + 0.07 * (1.0 - smoothstep(-0.47, -0.36, position.y));
    float scale = 1.0 + excited * mix(0.10, 0.20, node) + glint * 0.30 + lens * 0.21;
    /* El recuadro mide 1,543 unidades de alto a la distancia de la forma. */
    float formSize = 0.94 * formGrain / 1.543 * (1.0 + lens * 0.25 + wave * 0.5);
    float size = uHeight * mix(formSize, min(0.0098, base * scale) * mix(1.0, uGrain, 0.7), brain) * near;

    /* Los granos menores que un píxel conservan su área al moverse.
       Un margen de un píxel deja sitio al borde suavizado del disco. */
    vDiameter = max(size, 1.15);
    float coverage = (size * size) / (vDiameter * vDiameter);
    float cover = mix(1.0, presence * mix(0.53, 1.24, node) * (1.0 + glow * 0.18), brain);
    vAlpha = min(1.0, coverage * cover) * uFade * passing;
    /* Solo los nodos proyectan halo. Se contrae en la cara oculta para
       evitar tanto la acumulación de tinta como el sobredibujado. */
    float recess = 1.0 - exposure;
    vHalo = node * presence * (0.062 + 0.44 * recess * recess + 0.045 * (1.0 - lit) + glow * 0.18);
    vHalo *= brain * uFade * passing * (1.0 - smoothstep(0.0, 0.05, uDive));
    /* Cada grano de una figura es una cuenta con volumen propio. */
    vFlash = mix(0.2 + 0.5 * formLight, vFlash, brain);
    vSpread = vDiameter + 1.4 + node * uHeight * (0.022 + 0.004 * glow) * smoothstep(0.0, 0.55, presence) * brain * (1.0 - smoothstep(0.0, 0.05, uDive));
    gl_PointSize = vSpread;
    gl_Position = uFade * passing < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : clip;
  }
`;

const nightBands = `
  float nightAt(float y) {
    vec2 inside = step(uNight.xz, vec2(y)) * step(vec2(y), uNight.yw);
    return max(inside.x, inside.y);
  }
`;

export const particlesFragment = `
  /* Hasta dos franjas de pantalla con fondo oscuro, en píxeles del lienzo. */
  uniform vec4 uNight;
  /* Luz de la sala de Proceso: 1 si toda la ventana es fondo oscuro. */
  uniform float uRoom;
  /* Tema oscuro: toda la página es fondo oscuro. */
  uniform float uDark;
  /* Portal del hero: centro y radio. */
  uniform vec3 uPortal;
  ${particleVaryings}
  ${nightBands}

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    float edge = sqrt(r2) * vSpread - vDiameter;
    float ink = (1.0 - smoothstep(-1.04, 1.04, edge)) * vAlpha;
    float halo = exp(-5.8 * r2) * vHalo;
    float alpha = ink + halo * (1.0 - ink);
    if (alpha < 0.004) discard;
    /* Sobre morado la tinta se vuelve luz, justo en el borde de la sección. */
    float night = max(max(max(uDark, uRoom), nightAt(gl_FragCoord.y)), step(distance(gl_FragCoord.xy, uPortal.xy), uPortal.z));
    vec3 base = mix(vInk, mix(vec3(0.66, 0.43, 0.8), vec3(0.985, 0.94, 1.0), smoothstep(0.1, 0.85, vTone)), night);
    vec3 haze = mix(base, vec3(0.75, 0.48, 0.97), 0.3);
    if (ink == 0.0) {
      gl_FragColor = vec4(haze, alpha);
      return;
    }

    /* El grano fino solo necesita el sombreado del disco. Reservar el
       reflejo principal y el rebote de luz para los nodos. */
    vec2 local = p * (vSpread / vDiameter);
    float shade = 1.0 - 0.29 * clamp(local.x + local.y, 0.0, 1.0);
    vec3 coreColor = base * shade;
    if (vFlash > 0.0) {
      vec2 highlight = local + vec2(0.26, 0.33);
      vec2 bounce = local - vec2(0.36, 0.48);
      float shine = exp(-12.0 * dot(highlight, highlight));
      shine += 0.23 * exp(-6.0 * dot(bounce, bounce));
      coreColor = mix(coreColor, vec3(1.0, 0.97, 1.0), shine * vFlash);
    }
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
  uniform vec4 uNight;
  varying vec2 vUv;
  ${nightBands}

  void main() {
    float distanceSq = dot(vUv, vUv);
    float penumbra = exp(-distanceSq * 3.6);
    float contact = exp(-dot(vUv * vUv, vec2(8.0, 13.0)));
    float falloff = mix(penumbra, contact, 0.54) * (1.0 - smoothstep(0.64, 1.0, distanceSq));
    /* Tramado mínimo contra las bandas del degradado. */
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(0.283, 0.125, 0.45, falloff * uStrength * (1.0 - nightAt(gl_FragCoord.y)) + grain / 255.0 * step(0.02, falloff));
  }
`;
