"use client";

import { memo, use, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  ShaderMaterial,
  Vector3,
} from "three";
import type { MotionValue } from "framer-motion";
import type { Group } from "three";

/* ─────────────────────────────────────────────────────────────────────────
   El cerebro es una nube de puntos, no una malla.

   El GLB original (16.3 MB, 400.000 triángulos) era un sistema de partículas
   de Blender horneado a geometría: miles de icoesferas diminutas con forma de
   cerebro. Como lo que se ve son las partículas y no una superficie, se puede
   renderizar directamente como THREE.Points a partir de sus centros.

   public/models/brain-points.bin son esos centros: 8.625 posiciones en
   Float32 (101 KB, 158× menos). Se extrajeron del GLB por componentes conexas
   del índice, fusionando las que las costuras de UV habían partido en dos.

   Sobre la nube va una RED SINÁPTICA: aristas finas entre puntos vecinos
   (LineSegments) y señales luminosas que las recorren (Points desplazados en
   el vertex shader). El grafo se construye una vez con una rejilla espacial y
   es determinista; los tres sistemas comparten paleta, realce de profundidad
   y normalización de opacidad, así leen como un único volumen.
   ───────────────────────────────────────────────────────────────────────── */

const POINTS_URL = "/models/brain-points.bin";

/* Las mismas firmas cromáticas que utiliza la interfaz. Se instancian una
   sola vez: useFrame interpola hacia ellas sin crear objetos en cada frame. */
const SERVICE_ACCENTS = [
  new Color("#C6A7FF"),
  new Color("#65D8FF"),
  new Color("#748BFF"),
  new Color("#FF6BD6"),
  new Color("#8F6BFF"),
  new Color("#C8F4FF"),
] as const;

/* ─────────────────────────────────────────────────────────────────────────
   Anatomía de las seis disciplinas.

   Cada capacidad ocupa un SITIO en la corteza —un azimut y una elevación en el
   espacio del modelo—, no una posición en pantalla. Está pintado en el tejido,
   así que gira con la nube y se va detrás cuando el cerebro se aparta.

   Antes esto era un par (x, y) normalizado sobre el modelo, que no es un sitio
   sino una REBANADA: una franja vertical que atravesaba el volumen de lado a
   lado. Mientras el cerebro no giraba, colaba; en cuanto giraba, la franja se
   emborronaba por toda la silueta en vez de quedarse donde estaba.

   Los azimuts tampoco son decorativos. Las disciplinas de las tarjetas de la
   izquierda viven en el flanco izquierdo y las de la derecha en el derecho, y
   los valores están elegidos para que al presentar cada región hacia SU tarjeta
   el giro necesario alterne de sentido y no acumule nunca una vuelta: el
   cerebro mira a un lado y a otro, que es lo que hace un sistema cuando
   atiende, en vez de dar vueltas sobre sí mismo.

   La elevación reparte las seis regiones en tres alturas, las mismas que
   ocupan las filas de tarjetas.
   ───────────────────────────────────────────────────────────────────────── */
const DEG = Math.PI / 180;

const SERVICE_ANCHOR = [
  { azimuth: -73, elevation: 26 },
  { azimuth: 69, elevation: 30 },
  { azimuth: -53, elevation: 0 },
  { azimuth: 81, elevation: -6 },
  { azimuth: -65, elevation: -28 },
  { azimuth: 57, elevation: -30 },
] as const;

/* A cuánto del eje de cámara se presenta la región activa. De frente quedaría
   escorzada contra el centro del volumen, donde la nube es más densa y no se
   distingue nada; de perfil desaparecería por el borde. 35° la deja entera y
   claramente del lado de su tarjeta. */
const PRESENT_AZIMUTH = 35;

/** Dirección unitaria de una disciplina en el espacio del modelo. */
export function anchorDirection(index: number) {
  const { azimuth, elevation } = SERVICE_ANCHOR[index];
  const az = azimuth * DEG;
  const el = elevation * DEG;
  return {
    x: Math.sin(az) * Math.cos(el),
    y: Math.sin(el),
    z: Math.cos(az) * Math.cos(el),
  };
}

/** Giro que lleva la región de esa disciplina delante de su tarjeta. */
export function serviceRotation(index: number) {
  const side = index % 2 === 0 ? -1 : 1;
  return (side * PRESENT_AZIMUTH - SERVICE_ANCHOR[index].azimuth) * DEG;
}

/** Dirección de la región YA presentada: el sitio exacto al que mira la fibra. */
export function presentedDirection(index: number) {
  const side = index % 2 === 0 ? -1 : 1;
  const az = side * PRESENT_AZIMUTH * DEG;
  const el = SERVICE_ANCHOR[index].elevation * DEG;
  return {
    x: Math.sin(az) * Math.cos(el),
    y: Math.sin(el),
    z: Math.cos(az) * Math.cos(el),
  };
}

const ANCHOR_VECTORS = SERVICE_ANCHOR.map((_, i) => {
  const d = anchorDirection(i);
  return new Vector3(d.x, d.y, d.z);
});

/* Cámara casi ortográfica: lejos y con un fov estrecho que conserva el mismo
   encuadre que la cámara original (fov 38 a z=5). Con la cámara cerca, la
   mitad delantera de la nube se magnificaba ×1.5 y la trasera se encogía a
   ×0.75: como el cerebro no es simétrico adelante-atrás, en ciertos ángulos
   del giro la masa visible se hinchaba hacia un lado y desbordaba el anillo.
   Medido sobre la nube real: hasta 27px de descentrado y 17px de desborde en
   una caja de 563px. A z=30 la silueta queda acotada por el radio de barrido
   a cualquier ángulo y el descentrado geométrico desaparece. */
const CAMERA_Z = 30;

/* Alto visible en z=0. Es el encuadre original (2·5·tan 19°): conservarlo
   mantiene válidos FILL y POINT_SIZE. */
const FRAME = 3.4433;

/* BrainCanvas monta la cámara con esto: un solo sitio decide el encuadre. */
export const CAMERA = {
  z: CAMERA_Z,
  fov: (2 * Math.atan(FRAME / 2 / CAMERA_Z) * 180) / Math.PI,
  near: 0.1,
  far: 100,
} as const;

/* Fracción del encuadre que ocupa la nube en su posición más ancha: el 4%
   restante es el margen que absorbe los pocos puntos fuera del percentil. */
const FILL = 0.96;

/* El pivote es el CENTROIDE de la nube, no el centro de su caja envolvente.

   La caja la fijan unos pocos puntos dispersos del borde que apenas se ven,
   así que centrar por ella deja la masa visible corrida hacia un lado. Medido
   sobre las 8.625 partículas girando en 36 ángulos, el desplazamiento del
   centro visual —ponderado por el mismo realce de profundidad que aplica el
   shader— es de 13.5px con el centro de la caja y de 5.3px con el centroide,
   sobre una caja de 563px. Con el centroide el desplazamiento de la masa
   cruda es exactamente 0 a cualquier ángulo; lo que queda es solo el sesgo
   que introduce el propio realce, y ese lo cancela la compensación `drift`
   que se calcula en `fit` y aplica useFrame. */

/* Radio de barrido tomado en el percentil 99.9 en vez del máximo: 8 puntos
   sueltos no deben decidir el tamaño de toda la nube. Se salen un 1.5% del
   radio, que cabe de sobra en el 4% de margen que deja FILL. */
const SWEEP_PERCENTILE = 0.999;

/* Diámetro de cada punto en unidades de mundo YA ajustadas. Como fit.scale
   normaliza la nube a un tamaño fijo, esto no depende del modelo. Sale de
   querer ~3.2px con un canvas de 563: 3.2·FRAME/563. */
const POINT_SIZE = 0.0196;

/* ── Red sináptica ──────────────────────────────────────────────────────
   Calibrado offline sobre la nube real (scratchpad/brain-syn.mjs): aristas
   de entre 2.2 y 5 medianas de distancia al vecino más cercano — más cortas
   son ruido invisible, más largas cruzan surcos que deben quedar oscuros. El
   tope de grado reparte la malla por toda la corteza en vez de concentrarla
   en las zonas densas, y de las candidatas sobreviven las 4500 más cortas. */
const EDGE_MIN_F = 2.2;
const EDGE_MAX_F = 5.0;
const EDGE_DEG_CAP = 2;
const EDGE_MAX = 4500;

/* Diámetro de la señal viajera: ~6.5px en un canvas de 563 (6.5·FRAME/563),
   el doble que un punto de la nube. Solo el 12% de las aristas lleva señal
   (~550 a la vez): con más, el cerebro entero se enciende en purpurina
   blanca. Calibrado visualmente con el simulador offline. */
const SPARK_SIZE = 0.0398;
const SPARK_FRAC = 0.12;

/* La carga se cachea a nivel de módulo para que el <Suspense> de arriba la
   resuelva una sola vez aunque el componente se remonte. */
let pointsPromise: Promise<Float32Array> | null = null;
function loadPoints() {
  pointsPromise ??= fetch(POINTS_URL)
    .then((r) => r.arrayBuffer())
    .then((b) => new Float32Array(b));
  return pointsPromise;
}

const vertexShader = /* glsl */ `
  uniform float uSize;
  uniform float uScale;   // alto del canvas en píxeles · z de cámara / FRAME
  uniform vec2  uYRange;  // mínimo y máximo de Y, para normalizar el pulso
  uniform vec2  uXRange;  // rango horizontal para iluminación direccional
  uniform vec2  uDepth;   // distancia a cámara del punto más cercano y el más lejano

  uniform vec3  uCenter;  // centroide de la nube, en coordenadas del modelo
  uniform float uSweep;   // radio de barrido: normaliza la profundidad del tejido

  varying float vViewZ;
  varying float vNy;
  varying float vNx;
  varying vec3  vDir;     // dirección del punto DENTRO del modelo
  varying float vRad;     // 0 en el centro, 1 en la superficie

  void main() {
    vNy = (position.y - uYRange.x) / max(uYRange.y - uYRange.x, 0.0001);
    vNx = (position.x - uXRange.x) / max(uXRange.y - uXRange.x, 0.0001);

    /* En el espacio del MODELO, no en el de la vista: así la región de servicio
       queda pintada en el tejido y viaja con él al girar. */
    vec3 rel = position - uCenter;
    float rl = length(rel);
    vDir = rel / max(rl, 1e-5);
    vRad = rl / max(uSweep, 1e-5);

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewZ = -mv.z;

    /* Atenuación por perspectiva hecha a mano: un punto de diámetro uSize a
       distancia d ocupa uSize·uScale/d píxeles. Con la cámara casi
       ortográfica eso es prácticamente constante, así que la pista de
       profundidad se añade explícita y ACOTADA: ±14% de diámetro entre la
       cara cercana y la lejana, en vez del ×2 que imponía la cámara cerca. */
    float tz = clamp((uDepth.y - vViewZ) / max(uDepth.y - uDepth.x, 0.0001), 0.0, 1.0);
    gl_PointSize = uSize * uScale / max(vViewZ, 0.001) * mix(0.86, 1.14, tz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uScroll;
  uniform float uTransit;  // 1 mientras el cerebro gira, 0 cuando está quieto
  uniform vec3  uAccent;
  uniform vec3  uAnchor;
  uniform float uFocusIntensity;
  uniform vec2  uDepth;   // distancia a cámara del punto más cercano y del más lejano
  uniform float uOpacity;

  varying float vViewZ;
  varying float vNy;
  varying float vNx;
  varying vec3  vDir;
  varying float vRad;

  void main() {
    /* gl_PointCoord va de 0 a 1 dentro del cuadrado del punto. El smoothstep
       lo recorta a un disco con el borde difuminado: sin él se verían cuadros
       y con alpha dura, aliasing. */
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.14, d);
    if (alpha <= 0.001) discard;

    /* Profundidad normalizada: 1 el punto más cercano, 0 el más lejano. Es lo
       único que da volumen — sin luces ni normales, la única pista 3D es que
       la cara de delante brille más que la de detrás. */
    float t = clamp((uDepth.y - vViewZ) / max(uDepth.y - uDepth.x, 0.0001), 0.0, 1.0);

    vec3 cFar  = vec3(0.322, 0.145, 0.404);  // #522566
    vec3 cNear = vec3(0.851, 0.722, 0.902);  // #D9B8E6
    vec3 col = mix(cFar, cNear, pow(t, 1.4));

    /* Pulso que recorre la nube de abajo arriba cada 4.5 s: el mismo gesto que
       el barrido del hero. */
    float pulsePos = fract(uTime / 4.5) * 1.5 - 0.25;
    float a = (vNy - pulsePos) / 0.055;
    float pulse = exp(-a * a);
    col = mix(col, vec3(1.0, 0.94, 1.0), pulse * 0.6);

    /* Barrido de tránsito. Antes iba atado al scroll a secas: la banda subía y
       bajaba constantemente aunque el cerebro no estuviera haciendo nada, que
       es la misma clase de movimiento sin causa que el giro perpetuo. Ahora la
       amplitud la da uTransit, que solo vale 1 MIENTRAS el cerebro gira: la
       señal recorre el volumen justo cuando la atención cambia de sitio. */
    float scrollPos = fract(uScroll * 5.0001) * 1.5 - 0.25;
    float scrollDelta = (vNy - scrollPos) / 0.045;
    float scrollPulse = exp(-scrollDelta * scrollDelta) * uTransit;
    col = mix(col, vec3(0.93, 0.82, 1.0), scrollPulse * 0.82);

    /* Región de servicio: un CASQUETE en la superficie del modelo. Dos
       condiciones, y las dos hacen falta — el casquete la sitúa en una
       dirección concreta y la cáscara la deja en la corteza, porque una cuña
       que llega hasta el centro no es una región, es un relleno. Al vivir en
       coordenadas de modelo, gira con el cerebro: es un sitio, no una mancha
       en pantalla. */
    float cap = smoothstep(0.68, 0.96, dot(vDir, uAnchor));
    float shell = smoothstep(0.50, 0.92, vRad);
    float region = cap * shell * uFocusIntensity;
    float accentMix = 0.08 + region * 0.7 + scrollPulse * 0.16;
    col = mix(col, uAccent, clamp(accentMix, 0.0, 0.82));

    /* Respiración central y luz direccional tomada de los haces: fría en el
       hemisferio de entrada y cálida en el de salida. La mezcla es mínima
       para no teñir la anatomía, pero une cerebro y fibras en un solo volumen. */
    float breathe = 0.5 + 0.5 * sin(uTime * 1.35);
    float core = exp(-pow((vNy - 0.5) / 0.32, 2.0));
    vec3 coolLight = vec3(0.30, 0.54, 1.0);
    vec3 warmLight = vec3(1.0, 0.42, 0.22);
    vec3 directional = mix(coolLight, warmLight, smoothstep(0.18, 0.82, vNx));
    col = mix(col, directional, (0.035 + 0.04 * breathe) * core);
    col *= 0.94 + 0.12 * breathe * core;

    /* Los puntos de detrás aportan menos: con mezcla aditiva, si todos pesaran
       igual el centro de la nube se iría a blanco.

       La base es 0.45 y no menos porque este realce también descentra: al
       pesar más la cara frontal, el centro visual se desplaza con el giro.
       Medido, con base 0.28 el desplazamiento es de 5.3px y con 0.45 baja a
       3.6px, conservando contraste de profundidad suficiente. */
    float weight = 0.45 + 0.55 * t + pulse * 0.5 + scrollPulse * 0.38 + region * 0.42;

    gl_FragColor = vec4(col, alpha * weight * uOpacity);
  }
`;

/* Fibra sináptica: misma paleta y mismo realce de profundidad que los puntos,
   para que la malla se hunda en el volumen en vez de flotar encima. */
const lineVertexShader = /* glsl */ `
  varying float vViewZ;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewZ = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const lineFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec2  uDepth;
  uniform vec3  uAccent;
  uniform float uOpacity;

  varying float vViewZ;

  void main() {
    float t = clamp((uDepth.y - vViewZ) / max(uDepth.y - uDepth.x, 0.0001), 0.0, 1.0);
    vec3 cFar  = vec3(0.322, 0.145, 0.404);
    vec3 cNear = vec3(0.851, 0.722, 0.902);
    vec3 col = mix(cFar, cNear, pow(t, 1.4));
    col = mix(col, uAccent, 0.36 + 0.24 * t);
    float weight = 0.45 + 0.55 * t;
    /* 0.35 de base: calibrado para que la malla se lea como tejido fino sin
       robarle protagonismo a la anatomía de puntos. */
    gl_FragColor = vec4(col, 0.35 * weight * uOpacity);
  }
`;

/* Señal viajera: un sprite por arista activa. El vertex shader lo desplaza a
   lo largo de la arista con el tiempo; el fundido sin(π·p) evita que aparezca
   o desaparezca de golpe en los extremos. */
const sparkVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uSize;

  attribute vec3 aEnd;
  attribute vec2 aSeed;   // x: fase, y: sorteo del periodo

  varying float vViewZ;
  varying float vEnvelope;

  void main() {
    float period = 3.0 + 2.0 * aSeed.y;   // 3–5 s por trayecto
    float p = fract(uTime / period + aSeed.x);
    vEnvelope = sin(3.14159265 * p);

    vec4 mv = modelViewMatrix * vec4(mix(position, aEnd, p), 1.0);
    vViewZ = -mv.z;
    gl_PointSize = uSize * uScale / max(vViewZ, 0.001);
    gl_Position = projectionMatrix * mv;
  }
`;

const sparkFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec2  uDepth;
  uniform vec3  uAccent;
  uniform float uOpacity;
  uniform float uSparks;  // 0 con movimiento reducido: sin señales congeladas

  varying float vViewZ;
  varying float vEnvelope;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float fall = clamp((0.5 - d) / 0.38, 0.0, 1.0);
    float t = clamp((uDepth.y - vViewZ) / max(uDepth.y - uDepth.x, 0.0001), 0.0, 1.0);
    float weight = 0.45 + 0.55 * t;
    float alpha = 0.9 * vEnvelope * weight * uOpacity * fall * fall * uSparks;
    if (alpha <= 0.002) discard;
    vec3 sparkColor = mix(uAccent, vec3(1.0), 0.62);
    gl_FragColor = vec4(sparkColor, alpha);
  }
`;

/* Hash determinista por índice: el grafo y las fases de las señales son
   idénticos en cada carga, sin Math.random. Desplazamientos SIN signo (>>>)
   e imul: con >> aritmético el XOR final cancelaba siempre el bit alto y el
   resultado quedaba confinado a [0, 0.5). Uniforme en [0, 1), verificado. */
function hash(i: number) {
  let x = (i * 2654435761) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 2246822519) >>> 0;
  x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
}

function BrainModelInner({
  scrollRotation,
  scrollProgress,
  reducedMotion,
}: {
  scrollRotation: MotionValue<number>;
  scrollProgress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<Group>(null);
  const idle = useRef(0);
  const lastTheta = useRef(0);
  const transit = useRef(0);
  const positions = use(loadPoints());
  const { size, viewport } = useThree();

  /* Ajuste y centrado.

     La nube gira sobre Y, así que lo que decide cuánto ocupa en pantalla no es
     la caja envolvente sino el RADIO DE BARRIDO: la distancia máxima de un
     punto al eje de giro. */
  const fit = useMemo(() => {
    const n = positions.length / 3;
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    let sumX = 0, sumY = 0, sumZ = 0;
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i], y = positions[i + 1], z = positions[i + 2];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
      sumX += x; sumY += y; sumZ += z;
    }
    const cx = sumX / n;
    const cy = sumY / n;
    const cz = sumZ / n;

    /* Se ordenan los radios para poder tomar el percentil en vez del máximo.
       En el mismo bucle se acumulan los momentos de segundo orden centrados:
       de ellos salen, en forma cerrada, la anchura proyectada y el
       corrimiento del centro visual a cualquier ángulo de giro. */
    const radii = new Float64Array(n);
    let sxx = 0, szz = 0, sxz = 0, sxy = 0, syz = 0;
    for (let i = 0, k = 0; i < positions.length; i += 3, k++) {
      const dx = positions[i] - cx;
      const dy = positions[i + 1] - cy;
      const dz = positions[i + 2] - cz;
      radii[k] = Math.hypot(dx, dz);
      sxx += dx * dx; szz += dz * dz; sxz += dx * dz;
      sxy += dx * dy; syz += dy * dz;
    }
    radii.sort();
    const sweep = radii[Math.min(n - 1, Math.floor(n * SWEEP_PERCENTILE))];

    const halfHeight = Math.max(maxY - cy, cy - minY);
    const scale = (FRAME * FILL) / 2 / (Math.max(sweep, halfHeight) || 1);

    /* El realce de profundidad del shader (alpha, color y tamaño crecen hacia
       la cámara) pesa más la cara delantera: aun girando sobre el centroide,
       el centro VISUAL se corre unos píxeles según el ángulo. Ese peso,
       aproximado como recta a+b·t sobre la profundidad normalizada t, permite
       escribir la media ponderada de la proyección en forma cerrada a partir
       de los momentos: w(z') = (a+b/2) + (b/2s)·z', y como Σx'=Σy=Σz'=0 solo
       sobreviven los términos cruzados. useFrame la aplica invertida y el
       centro percibido queda clavado (medido: de 27px de deriva a <5px). */
    const luma = (r: number, g: number, b: number) =>
      0.2126 * r + 0.7152 * g + 0.0722 * b;
    const lFar = luma(0.322, 0.145, 0.404);
    const lNear = luma(0.851, 0.722, 0.902);
    const SAMPLES = 256;
    let st = 0, sf = 0, stt = 0, stf = 0;
    for (let i = 0; i < SAMPLES; i++) {
      const t = i / (SAMPLES - 1);
      const wPerc =
        (0.45 + 0.55 * t) * // peso alpha del fragment
        (lFar + (lNear - lFar) * Math.pow(t, 1.4)) * // luminancia del color
        Math.pow(0.86 + 0.28 * t, 2); // área de la pista de tamaño del vertex
      st += t; sf += wPerc; stt += t * t; stf += t * wPerc;
    }
    const bFit = (SAMPLES * stf - st * sf) / (SAMPLES * stt - st * st);
    const aFit = (sf - bFit * st) / SAMPLES;

    return {
      scale,
      /* El casquete de servicio necesita saber dónde está el centro y hasta
         dónde llega el tejido, así que ambos salen de aquí a los uniformes. */
      sweep,
      center: [cx, cy, cz] as const,
      /* Sin desplazar ni escalar: el shader normaliza sobre `position`, que es
         el atributo crudo, no la posición transformada. */
      yRange: [minY, maxY] as const,
      xRange: [minX, maxX] as const,
      /* Distancia a cámara del punto más cercano y del más lejano, ya en
         unidades escaladas: con eso el degradado de profundidad usa el rango
         real de la nube en vez de constantes a ojo. */
      depth: [CAMERA_Z - sweep * scale, CAMERA_Z + sweep * scale] as const,
      /* Corrimiento del centro visual por ángulo θ, en unidades del modelo:
         x: gain·(x1·sin2θ + x2·cos2θ)   y: gain·(y1·sinθ + y2·cosθ) */
      drift: {
        gain: bFit / 2 / ((aFit + bFit / 2) * sweep * n),
        x1: (szz - sxx) / 2,
        x2: sxz,
        y1: -sxy,
        y2: syz,
      },
      /* Varianza de la anchura proyectada por ángulo: de frente la misma nube
         cabe en menos área y con mezcla aditiva brillaría ~25% más, así que
         useFrame rebaja uOpacity en proporción a la anchura. */
      width: {
        xx: sxx,
        zz: szz,
        xz: sxz,
        max: (sxx + szz) / 2 + Math.hypot((sxx - szz) / 2, sxz),
      },
    };
  }, [positions]);

  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(positions, 3));
    return g;
  }, [positions]);

  /* Red sináptica: grafo de vecindad construido una vez con rejilla espacial.
     Las distancias se derivan de la mediana al vecino más cercano, así el
     grafo se recalibra solo si algún día se cambia el modelo de puntos. */
  const web = useMemo(() => {
    const n = positions.length / 3;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < positions.length; i += 3) {
      if (positions[i] < minX) minX = positions[i];
      if (positions[i] > maxX) maxX = positions[i];
      if (positions[i + 1] < minY) minY = positions[i + 1];
      if (positions[i + 1] > maxY) maxY = positions[i + 1];
      if (positions[i + 2] < minZ) minZ = positions[i + 2];
      if (positions[i + 2] > maxZ) maxZ = positions[i + 2];
    }
    const maxDim = Math.max(maxX - minX, maxY - minY, maxZ - minZ) || 1;

    /* Rejilla espacial con clave entera empaquetada (10 bits por eje) y
       distancias al CUADRADO: las claves de texto, los callbacks por par y
       Math.hypot sobre ~900k pares rechazados eran lo que dominaba el coste
       (medido: ~130 ms de bloqueo del hilo al montar; así queda en decenas).
       La raíz solo se toma para la mediana, y ordenar por d² ordena por d. */
    const buildGrid = (cell: number) => {
      const grid = new Map<number, number[]>();
      for (let k = 0; k < n; k++) {
        const key =
          (Math.floor(positions[k * 3] / cell) + 512) |
          ((Math.floor(positions[k * 3 + 1] / cell) + 512) << 10) |
          ((Math.floor(positions[k * 3 + 2] / cell) + 512) << 20);
        const bucket = grid.get(key);
        if (bucket) bucket.push(k);
        else grid.set(key, [k]);
      }
      return grid;
    };

    /* Mediana de distancia al vecino más cercano. */
    const nnCell = maxDim / 30;
    const nnGrid = buildGrid(nnCell);
    const nnSq: number[] = [];
    for (let k = 0; k < n; k++) {
      const px = positions[k * 3], py = positions[k * 3 + 1], pz = positions[k * 3 + 2];
      const gx = Math.floor(px / nnCell) + 512;
      const gy = Math.floor(py / nnCell) + 512;
      const gz = Math.floor(pz / nnCell) + 512;
      let best = Infinity;
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++)
          for (let dz = -1; dz <= 1; dz++) {
            const bucket = nnGrid.get((gx + dx) | ((gy + dy) << 10) | ((gz + dz) << 20));
            if (!bucket) continue;
            for (const j of bucket) {
              if (j === k) continue;
              const ax = positions[j * 3] - px;
              const ay = positions[j * 3 + 1] - py;
              const az = positions[j * 3 + 2] - pz;
              const d2 = ax * ax + ay * ay + az * az;
              if (d2 < best) best = d2;
            }
          }
      if (isFinite(best)) nnSq.push(best);
    }
    nnSq.sort((a, b) => a - b);
    const medianSq = nnSq[Math.floor(nnSq.length / 2)];
    const medianNN = medianSq ? Math.sqrt(medianSq) : maxDim / 100;

    /* Candidatas dentro de la banda de distancias, las más cortas primero,
       con tope de grado por punto. */
    const minD2 = EDGE_MIN_F * medianNN * (EDGE_MIN_F * medianNN);
    const maxD = EDGE_MAX_F * medianNN;
    const maxD2 = maxD * maxD;
    const grid = buildGrid(maxD);
    const candidates: [number, number, number][] = [];
    for (let k = 0; k < n; k++) {
      const px = positions[k * 3], py = positions[k * 3 + 1], pz = positions[k * 3 + 2];
      const gx = Math.floor(px / maxD) + 512;
      const gy = Math.floor(py / maxD) + 512;
      const gz = Math.floor(pz / maxD) + 512;
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++)
          for (let dz = -1; dz <= 1; dz++) {
            const bucket = grid.get((gx + dx) | ((gy + dy) << 10) | ((gz + dz) << 20));
            if (!bucket) continue;
            for (const j of bucket) {
              if (j <= k) continue;
              const ax = positions[j * 3] - px;
              const ay = positions[j * 3 + 1] - py;
              const az = positions[j * 3 + 2] - pz;
              const d2 = ax * ax + ay * ay + az * az;
              if (d2 >= minD2 && d2 <= maxD2) candidates.push([k, j, d2]);
            }
          }
    }
    candidates.sort((a, b) => a[2] - b[2]);
    const degree = new Uint8Array(n);
    const edges: [number, number][] = [];
    for (const [i, j] of candidates) {
      if (degree[i] >= EDGE_DEG_CAP || degree[j] >= EDGE_DEG_CAP) continue;
      degree[i]++;
      degree[j]++;
      edges.push([i, j]);
      if (edges.length >= EDGE_MAX) break;
    }

    const linePos = new Float32Array(edges.length * 6);
    edges.forEach(([i, j], e) => {
      linePos[e * 6] = positions[i * 3];
      linePos[e * 6 + 1] = positions[i * 3 + 1];
      linePos[e * 6 + 2] = positions[i * 3 + 2];
      linePos[e * 6 + 3] = positions[j * 3];
      linePos[e * 6 + 4] = positions[j * 3 + 1];
      linePos[e * 6 + 5] = positions[j * 3 + 2];
    });
    const lines = new BufferGeometry();
    lines.setAttribute("position", new BufferAttribute(linePos, 3));

    /* Señales: el sorteo usa el índice de arista, así la selección y las
       fases no cambian entre cargas. */
    const active: number[] = [];
    for (let e = 0; e < edges.length; e++) {
      if (hash(e + 123457) < SPARK_FRAC) active.push(e);
    }
    const start = new Float32Array(active.length * 3);
    const end = new Float32Array(active.length * 3);
    const seed = new Float32Array(active.length * 2);
    active.forEach((e, m) => {
      const [i, j] = edges[e];
      start[m * 3] = positions[i * 3];
      start[m * 3 + 1] = positions[i * 3 + 1];
      start[m * 3 + 2] = positions[i * 3 + 2];
      end[m * 3] = positions[j * 3];
      end[m * 3 + 1] = positions[j * 3 + 1];
      end[m * 3 + 2] = positions[j * 3 + 2];
      seed[m * 2] = hash(e);
      seed[m * 2 + 1] = hash(e + 77777);
    });
    const sparks = new BufferGeometry();
    sparks.setAttribute("position", new BufferAttribute(start, 3));
    sparks.setAttribute("aEnd", new BufferAttribute(end, 3));
    sparks.setAttribute("aSeed", new BufferAttribute(seed, 2));

    return { lines, sparks };
  }, [positions]);

  const materialRef = useRef<ShaderMaterial>(null);
  const lineMaterialRef = useRef<ShaderMaterial>(null);
  const sparkMaterialRef = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uTransit: { value: 0 },
      uAccent: { value: SERVICE_ACCENTS[0].clone() },
      uAnchor: { value: ANCHOR_VECTORS[0].clone() },
      uCenter: { value: new Vector3() },
      uSweep: { value: 1 },
      uFocusIntensity: { value: 1 },
      uSize: { value: POINT_SIZE },
      uScale: { value: 600 },
      uYRange: { value: [0, 1] },
      uXRange: { value: [0, 1] },
      uDepth: { value: [CAMERA_Z - 1, CAMERA_Z + 1] },
      uOpacity: { value: 0.85 },
    }),
    [],
  );
  const lineUniforms = useMemo(
    () => ({
      uDepth: { value: [CAMERA_Z - 1, CAMERA_Z + 1] },
      uAccent: { value: SERVICE_ACCENTS[0].clone() },
      uOpacity: { value: 0.85 },
    }),
    [],
  );
  const sparkUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: SPARK_SIZE },
      uScale: { value: 600 },
      uDepth: { value: [CAMERA_Z - 1, CAMERA_Z + 1] },
      uAccent: { value: SERVICE_ACCENTS[0].clone() },
      uOpacity: { value: 0.85 },
      uSparks: { value: 1 },
    }),
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    /* El cerebro NO tiene giro propio. Antes acumulaba 0.055 rad/s pasara lo
       que pasara: daba vueltas sobre sí mismo aunque nadie tocara la página, y
       eso es exactamente lo que hacía que la rotación no significara nada.
       Ahora el ángulo lo decide entero quien mira —la disciplina activa— y lo
       único que queda encima es un balanceo de ±1.1°, por debajo del umbral en
       que se lee como rotación, para que no parezca una imagen congelada. */
    if (!reducedMotion) idle.current += dt;
    const sway = reducedMotion ? 0 : Math.sin(idle.current * 0.21) * 0.019;
    const theta = scrollRotation.get() + sway;

    /* Cuánto está girando, medido y no supuesto: velocidad angular normalizada
       contra el ritmo típico de una transición (0.6 rad/s), suavizada para que
       no parpadee entre frames. De aquí sale el barrido del shader. */
    const spin = Math.abs(theta - lastTheta.current) / Math.max(dt, 1e-4);
    lastTheta.current = theta;
    transit.current +=
      (Math.min(1, spin / 0.6) - transit.current) * (1 - Math.exp(-dt * 5));
    const sin = Math.sin(theta);
    const cos = Math.cos(theta);
    const sin2 = 2 * sin * cos;
    const cos2 = cos * cos - sin * sin;

    /* El tamaño en píxeles depende de la resolución del canvas, así que se
       recalcula: si no, al redimensionar los puntos cambiarían de grosor
       aparente. uScale = alto_px/(2·tan(fov/2)) = alto_px·z/FRAME. */
    const scalePx = (size.height * viewport.dpr * CAMERA_Z) / FRAME;
    /* Densidad constante durante el giro: la opacidad sigue a la anchura
       proyectada para que la vista frontal, más estrecha, no se encienda. */
    const varX =
      fit.width.xx * cos * cos + fit.width.zz * sin * sin + fit.width.xz * sin2;
    const opacity = 0.85 * Math.sqrt(Math.max(varX, 0) / fit.width.max);

    /* Capítulo continuo 0–5. React solo conoce el índice discreto; el shader
       recibe la posición exacta y hace la interpolación visual por frame. */
    const storyProgress = Math.min(1, Math.max(0, scrollProgress.get()));
    const chapter = storyProgress * (SERVICE_ACCENTS.length - 1);
    const serviceIndex = Math.round(chapter);
    const focusIntensity = reducedMotion
      ? 0.35
      : 1 - Math.min(1, Math.abs(chapter - serviceIndex) * 2);
    const colorFollow = 1 - Math.exp(-dt * 8);
    const focusFollow = 1 - Math.exp(-dt * 10);

    const material = materialRef.current;
    if (material) {
      if (!reducedMotion) material.uniforms.uTime.value += dt;
      material.uniforms.uScroll.value = reducedMotion ? 0 : storyProgress;
      material.uniforms.uTransit.value = reducedMotion ? 0 : transit.current;
      material.uniforms.uAccent.value.lerp(
        SERVICE_ACCENTS[serviceIndex],
        colorFollow,
      );
      /* Se interpola la DIRECCIÓN y se renormaliza: un lerp crudo entre dos
         vectores unitarios pasa por dentro del volumen y la región se hundiría
         hacia el centro a mitad de camino. */
      material.uniforms.uAnchor.value
        .lerp(ANCHOR_VECTORS[serviceIndex], focusFollow)
        .normalize();
      material.uniforms.uCenter.value.set(
        fit.center[0],
        fit.center[1],
        fit.center[2],
      );
      material.uniforms.uSweep.value = fit.sweep;
      material.uniforms.uFocusIntensity.value +=
        (focusIntensity - material.uniforms.uFocusIntensity.value) * focusFollow;
      material.uniforms.uScale.value = scalePx;
      material.uniforms.uYRange.value = [fit.yRange[0], fit.yRange[1]];
      material.uniforms.uXRange.value = [fit.xRange[0], fit.xRange[1]];
      material.uniforms.uDepth.value = [fit.depth[0], fit.depth[1]];
      material.uniforms.uOpacity.value = opacity;
    }

    const lineMaterial = lineMaterialRef.current;
    if (lineMaterial) {
      lineMaterial.uniforms.uDepth.value = [fit.depth[0], fit.depth[1]];
      if (material) {
        lineMaterial.uniforms.uAccent.value.copy(
          material.uniforms.uAccent.value,
        );
      }
      lineMaterial.uniforms.uOpacity.value = opacity;
    }

    const sparkMaterial = sparkMaterialRef.current;
    if (sparkMaterial && material) {
      /* Mismo reloj que los puntos: las señales se congelan junto al pulso. */
      sparkMaterial.uniforms.uTime.value = material.uniforms.uTime.value;
      sparkMaterial.uniforms.uScale.value = scalePx;
      sparkMaterial.uniforms.uDepth.value = [fit.depth[0], fit.depth[1]];
      sparkMaterial.uniforms.uAccent.value.copy(
        material.uniforms.uAccent.value,
      );
      sparkMaterial.uniforms.uOpacity.value = opacity;
      sparkMaterial.uniforms.uSparks.value = reducedMotion ? 0 : 1;
    }

    const group = groupRef.current;
    if (!group) return;

    group.rotation.y = theta;
    const renderScale = fit.scale * (1 + (reducedMotion ? 0 : focusIntensity * 0.018));
    group.scale.setScalar(renderScale);
    /* Contra-corrimiento del centro visual: la masa percibida —ponderada por
       el realce de profundidad— queda en el centro exacto a cualquier ángulo. */
    const { gain, x1, x2, y1, y2 } = fit.drift;
    group.position.x = -renderScale * gain * (x1 * sin2 + x2 * cos2);
    group.position.y = -renderScale * gain * (y1 * sin + y2 * cos);
  });

  const centerOffset = [
    -fit.center[0],
    -fit.center[1],
    -fit.center[2],
  ] as const;

  return (
    <group ref={groupRef} scale={fit.scale}>
      <points geometry={geometry} frustumCulled={false} position={centerOffset}>
        <shaderMaterial
          ref={materialRef}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          /* Aditiva: donde se acumulan partículas la nube se enciende sola, y
             eso es lo que la hace leer como volumen y no como confeti. */
          blending={AdditiveBlending}
        />
      </points>
      <lineSegments
        geometry={web.lines}
        frustumCulled={false}
        position={centerOffset}
      >
        <shaderMaterial
          ref={lineMaterialRef}
          uniforms={lineUniforms}
          vertexShader={lineVertexShader}
          fragmentShader={lineFragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </lineSegments>
      <points
        geometry={web.sparks}
        frustumCulled={false}
        position={centerOffset}
      >
        <shaderMaterial
          ref={sparkMaterialRef}
          uniforms={sparkUniforms}
          vertexShader={sparkVertexShader}
          fragmentShader={sparkFragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  );
}

export const BrainModel = memo(BrainModelInner);
