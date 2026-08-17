"use client";

import { memo, use, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  ShaderMaterial,
} from "three";
import type { Group } from "three";
import { ACCENTS, LOBE_OF_SLOT, WEIGHT_FLOOR, type AtlasStage } from "@/lib/atlas";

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

   ── El atlas ──────────────────────────────────────────────────────────────
   El volumen se ABRE en seis lóbulos, uno por capacidad. La partición viene
   horneada en brain-lobes.bin (§ scripts/build-lobes.mjs) y cada punto, cada
   arista y cada señal sabe a qué lóbulo pertenece.

   La separación se aplica DESPUÉS de proyectar, en espacio de clip:

       clip.xy = atlasNdc(clip.xy / clip.w, k) * clip.w;

   Dividir por clip.w y volver a multiplicar cancela la división de
   perspectiva, así que el desplazamiento es una traslación de PANTALLA pura:
   la misma en el punto más cercano del lóbulo y en el más lejano. Sumarlo en
   espacio de vista —que es lo obvio— lo dividiría luego por w, que varía un 5%
   a lo largo de la nube, y el lóbulo saldría cizallado en profundidad. Y como
   clip.z no se toca, la rampa de volumen, el realce de profundidad y el orden
   aparente siguen siendo los de siempre.

   Sobre ese mismo espacio va el AUMENTO de la pieza protagonista, alrededor de
   su propio centro (`uAnchor`). Escalar en NDC escala los píxeles por igual en
   los dos ejes —x mide en mitades de ancho e y en mitades de alto, y ambas se
   multiplican por el mismo factor—, así que la pieza crece sin deformarse. El
   tamaño del punto va detrás (`gl_PointSize *= uZoom`), y con eso la densidad
   por píxel se conserva: la pieza brilla igual de cerca que de lejos.

   Las aristas que unen dos lóbulos no se borran al abrir: se ESTIRAN. Cada
   extremo recibe el desplazamiento del suyo y, como la proyección conserva las
   rectas, el cable sigue siendo la fibra. Las señales viajan por dentro
   interpolando entre los dos extremos YA transformados, así que caen
   exactamente sobre el cable que se ve.
   ───────────────────────────────────────────────────────────────────────── */

const POINTS_URL = "/models/brain-points.bin";
const LOBES_URL = "/models/brain-lobes.bin";

/* Las mismas firmas cromáticas que utiliza la interfaz. Se instancian una
   sola vez: useFrame interpola hacia ellas sin crear objetos en cada frame. */
const SERVICE_ACCENTS = ACCENTS.map((hex) => new Color(hex));

/* El acento de cada LÓBULO, en el orden en que el .bin los numera. Es el de su
   ranura: la permutación vive en lib/atlas.ts porque la decide el reparto de la
   lámina, no la anatomía. */
const LOBE_ACCENTS = (() => {
  const out: Color[] = [];
  LOBE_OF_SLOT.forEach((lobe, slot) => {
    out[lobe] = SERVICE_ACCENTS[slot];
  });
  return out;
})();

const SLOT_OF_LOBE = (() => {
  const out: number[] = [];
  LOBE_OF_SLOT.forEach((lobe, slot) => {
    out[lobe] = slot;
  });
  return out;
})();

/* ─────────────────────────────────────────────────────────────────────────
   Dónde vive cada disciplina.

   Antes cada capacidad era una DIRECCIÓN en el modelo y el shader la encendía
   con un casquete: una mancha difusa sobre un volumen que además había que
   girar para enseñarla. Ahora cada capacidad es una PIEZA — un lóbulo entero
   con sus 1.300-1.600 puntos, sus fibras y su relieve— y no hay nada que
   encender ni que girar: la pieza está ahí, separada, desde el primer
   fotograma.

   El reparto se hornea offline (scripts/build-lobes.mjs) por agrupamiento
   espacial, no por dirección desde el centro. La diferencia no es sutil:
   repartir por dirección corta CUÑAS, que al separarse enseñan una cara plana
   y dejan un hueco rectangular en medio; agrupar por posición da lóbulos
   compactos que siguen leyéndose como anatomía cuando se apartan. Está
   rasterizado y comparado antes de escribir una línea de esto.
   ───────────────────────────────────────────────────────────────────────── */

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

/* Píxeles de diámetro de un punto por cada píxel de diámetro del volumen. Sale
   de la calibración original —3.204 px de punto sobre una nube de 540.6 px— y
   es lo que mantiene la DENSIDAD constante ahora que el volumen ya no ocupa
   siempre lo mismo: el tamaño del punto se recalcula cada frame a partir del
   diámetro pedido en vez de ser una constante de mundo.

   Hacía falta porque gl_PointSize no depende de la matriz de modelo: encoger el
   grupo no encoge los puntos, así que un volumen a la mitad de tamaño tendría
   el cuádruple de densidad y se quemaría a blanco. */
const POINT_PX_PER_D = 3.204 / 540.6;

/* Por debajo de esto un punto deja de ser un disco y empieza a parpadear entre
   píxeles. Cuando el suelo muerde —solo en las piezas pequeñas de móvil— la
   opacidad baja en la misma proporción de área, que es la conservación exacta
   del flujo aditivo: la pieza brilla por píxel lo mismo que brillaría si se
   hubiera podido dibujar a su tamaño real. */
const POINT_PX_FLOOR = 1.55;

/* Relación entre el diámetro de una señal viajera y el de un punto: se conserva
   la proporción calibrada originalmente (6.5 px frente a 3.2). */
const SPARK_RATIO = 0.0398 / 0.0196;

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

/* Solo el 12% de las aristas lleva señal (~550 a la vez): con más, el cerebro
   entero se enciende en purpurina blanca. Los haces que sobreviven a la
   apertura llevan bastantes más, porque son los únicos cables que quedan a la
   vista y son los que tienen que demostrar que el tejido sigue conectado. */
const SPARK_FRAC = 0.12;
const SPARK_FRAC_BUNDLE = 0.55;

/* ── Qué fibras aguantan al abrir ────────────────────────────────────────
   De las 183 aristas que unen dos lóbulos, dibujarlas TODAS estiradas no da
   tejido: da la jaula de alambre de una pantalla de lámpara. Comprobado
   rasterizando las dos versiones (scratchpad/ship-desktop.png).

   Así que de cada par de lóbulos sobreviven sus BUNDLE_PER_PAIR fibras más
   cortas, y solo si ese par tiene contacto real —por debajo de
   BUNDLE_MIN_FIBRES son fibras sueltas de la frontera, no un haz—. El resto no
   se borra: se desgarra a medida que el atlas se abre, que es exactamente lo
   que hace un tejido cuando lo separas. */
const BUNDLE_PER_PAIR = 9;
const BUNDLE_MIN_FIBRES = 10;

/* La carga se cachea a nivel de módulo para que el <Suspense> de arriba la
   resuelva una sola vez aunque el componente se remonte. */
let cloudPromise: Promise<{ points: Float32Array; lobes: Uint8Array }> | null =
  null;
function loadCloud() {
  cloudPromise ??= Promise.all([
    fetch(POINTS_URL).then((r) => r.arrayBuffer()),
    fetch(LOBES_URL).then((r) => r.arrayBuffer()),
  ]).then(([p, l]) => {
    const points = new Float32Array(p);
    const lobes = new Uint8Array(l);
    if (lobes.length !== points.length / 3) {
      throw new Error(
        `brain-lobes.bin (${lobes.length}) no cuadra con brain-points.bin (${points.length / 3})`,
      );
    }
    return { points, lobes };
  });
  return cloudPromise;
}

/* Bloque compartido por los tres vertex shaders: dónde está cada pieza.

   Todo va en NDC y se aplica DESPUÉS de proyectar. `uOffset` traslada la pieza
   y `uZoom` la agranda alrededor de su propio centro ya trasladado
   (`uAnchor`), que es el único punto que no se mueve al aumentar. Los tres
   sistemas de dibujo comparten estos uniformes, así que es imposible que un
   cable se quede en un sitio y su lóbulo en otro. */
const atlasChunk = /* glsl */ `
  uniform vec2  uOffset[6];   // traslación de la pieza, en NDC
  uniform vec2  uAnchor[6];   // centro de la pieza ya trasladada, en NDC
  uniform float uZoom[6];     // aumento alrededor de ese centro
  uniform float uLift[6];     // 0 dentro del volumen, 1 en su destino
  uniform float uTint[6];     // cuánto acento muestra la pieza
  uniform float uWeight[6];   // brillo de la pieza
  uniform vec3  uAccentOf[6];

  vec2 atlasNdc(vec2 ndc, int k) {
    return uAnchor[k] + (ndc + uOffset[k] - uAnchor[k]) * uZoom[k];
  }

  vec4 atlasClip(vec4 clip, int k) {
    clip.xy = atlasNdc(clip.xy / clip.w, k) * clip.w;
    return clip;
  }
`;

const vertexShader = /* glsl */ `
  attribute float aLobe;

  uniform float uSize;
  uniform float uScale;   // alto del canvas en píxeles · z de cámara / FRAME
  uniform vec2  uYRange;  // mínimo y máximo de Y, para normalizar el pulso
  uniform vec2  uXRange;  // rango horizontal para iluminación direccional
  uniform vec2  uDepth;   // distancia a cámara del punto más cercano y el más lejano

  ${atlasChunk}

  varying float vViewZ;
  varying float vNy;
  varying float vNx;
  varying float vWeight;
  varying float vLift;
  varying float vTint;
  varying vec3  vAccent;

  void main() {
    vNy = (position.y - uYRange.x) / max(uYRange.y - uYRange.x, 0.0001);
    vNx = (position.x - uXRange.x) / max(uXRange.y - uXRange.x, 0.0001);

    int k = int(aLobe + 0.5);
    vWeight = uWeight[k];
    vLift = uLift[k];
    vTint = uTint[k];
    vAccent = uAccentOf[k];

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewZ = -mv.z;

    /* Atenuación por perspectiva hecha a mano: un punto de diámetro uSize a
       distancia d ocupa uSize·uScale/d píxeles. Con la cámara casi
       ortográfica eso es prácticamente constante, así que la pista de
       profundidad se añade explícita y ACOTADA: ±14% de diámetro entre la
       cara cercana y la lejana, en vez del ×2 que imponía la cámara cerca. */
    float tz = clamp((uDepth.y - vViewZ) / max(uDepth.y - uDepth.x, 0.0001), 0.0, 1.0);
    /* El punto crece con la pieza: si no, una pieza al 160% tendría el 39% de
       su densidad y se apagaría justo cuando es la protagonista. */
    gl_PointSize = uSize * uScale / max(vViewZ, 0.001) * mix(0.86, 1.14, tz) * uZoom[k];
    gl_Position = atlasClip(projectionMatrix * mv, k);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uTransit;  // 1 mientras alguna pieza viaja, 0 cuando ha asentado
  uniform vec2  uDepth;   // distancia a cámara del punto más cercano y del más lejano
  uniform float uOpacity;

  varying float vViewZ;
  varying float vNy;
  varying float vNx;
  varying float vWeight;
  varying float vLift;
  varying float vTint;
  varying vec3  vAccent;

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

    /* Barrido de separación: una banda de luz recorre la PIEZA mientras viaja,
       y su posición es la propia separación de esa pieza. Como una pieza en
       reposo tiene vLift = 0 y una ya colocada vLift = 1, en ambos casos la
       banda cae fuera del volumen: solo se enciende lo que se está moviendo.
       La amplitud la pone uTransit, que mide la velocidad real. */
    float openPos = vLift * 1.5 - 0.25;
    float openDelta = (vNy - openPos) / 0.045;
    float openPulse = exp(-openDelta * openDelta) * uTransit;
    col = mix(col, vec3(0.93, 0.82, 1.0), openPulse * 0.82);

    /* El color de la disciplina no es una mancha proyectada sobre el volumen:
       es el color de SU PIEZA, y por eso solo aparece cuando la pieza se
       separa. Con la pieza dentro del volumen (vTint = 0) el tinte cae a 0.08,
       que es exactamente el volumen unificado de siempre — invariante de no
       regresión. */
    float accentMix = 0.08 + vTint * 0.34 + openPulse * 0.16;
    col = mix(col, vAccent, clamp(accentMix, 0.0, 0.82));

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
       3.6px, conservando contraste de profundidad suficiente.

       vWeight es el brillo de la pieza. Con las seis a 1.0 —que es el estado en
       reposo— la expresión es idéntica a la de siempre. */
    float weight = (0.45 + 0.55 * t + pulse * 0.5 + openPulse * 0.38) * vWeight;

    gl_FragColor = vec4(col, alpha * weight * uOpacity);
  }
`;

/* Fibra sináptica: misma paleta y mismo realce de profundidad que los puntos,
   para que la malla se hunda en el volumen en vez de flotar encima.

   Cada extremo lleva SU lóbulo y el del otro extremo. Con los dos, el vértice
   puede calcular cuánto se ha estirado la fibra —la distancia entre las dos
   ranuras— y apagarse en proporción. Es la diferencia entre un tejido que se
   desgarra y una jaula de cables: con las 516 fibras transfronterizas a plena
   intensidad, la lámina se convierte en el alambre de una pantalla de lámpara.
   Comprobado rasterizando las dos versiones. */
const lineVertexShader = /* glsl */ `
  attribute float aLobe;
  attribute float aOther;
  attribute float aKeep;   // 1 si la fibra es de un haz y aguanta la apertura

  ${atlasChunk}

  uniform float uAspect;
  uniform vec2  uStretch;   // NDC: donde empieza y donde acaba el desvanecido

  varying float vViewZ;
  varying float vWeight;
  varying float vFade;
  varying float vOpen;
  varying vec3  vAccent;

  void main() {
    int k = int(aLobe + 0.5);
    int o = int(aOther + 0.5);

    /* Dos causas independientes de que una fibra desaparezca al abrir: que se
       desgarre (no es de un haz) o que su haz se estire tanto que cruzaría la
       lámina entera. El cuadrado hace la caída más seca: sin él, medio millar
       de líneas a media intensidad siguen sumando una malla.

       El estiramiento se mide en medios ANCHOS de caja: dividir por uAspect
       lleva la componente vertical a las mismas unidades que la horizontal. Si
       se midiera contra el alto, cambiar la proporción de la caja —que es una
       decisión de maquetación— apagaría o encendería haces por su cuenta. */
    vec2 gap = uOffset[k] - uOffset[o];
    float stretch = length(vec2(gap.x, gap.y / uAspect));
    float taut = 1.0 - smoothstep(uStretch.x, uStretch.y, stretch);
    /* Dos piezas en reposo comparten desplazamiento, así que su tejido interior
       nunca se estira: solo se desgarra lo que une la pieza que sale con lo que
       deja atrás. */
    float open = max(uLift[k], uLift[o]);
    vFade = taut * taut * mix(1.0, aKeep, open);
    vOpen = max(uTint[k], uTint[o]);
    vWeight = max(uWeight[k], uWeight[o]);
    vAccent = mix(uAccentOf[k], uAccentOf[o], 0.5);

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewZ = -mv.z;
    gl_Position = atlasClip(projectionMatrix * mv, k);
  }
`;

const lineFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec2  uDepth;
  uniform float uOpacity;

  varying float vViewZ;
  varying float vWeight;
  varying float vFade;
  varying float vOpen;
  varying vec3  vAccent;

  void main() {
    float t = clamp((uDepth.y - vViewZ) / max(uDepth.y - uDepth.x, 0.0001), 0.0, 1.0);
    vec3 cFar  = vec3(0.322, 0.145, 0.404);
    vec3 cNear = vec3(0.851, 0.722, 0.902);
    vec3 col = mix(cFar, cNear, pow(t, 1.4));
    col = mix(col, vAccent, (0.36 + 0.24 * t) * mix(0.45, 1.0, vOpen));
    float weight = 0.45 + 0.55 * t;
    /* 0.35 de base: calibrado para que la malla se lea como tejido fino sin
       robarle protagonismo a la anatomía de puntos. El haz que sobrevive al
       estiramiento sube a 0.5: es lo único que sostiene la afirmación de que
       la pieza que se ha ido sigue siendo parte del mismo cerebro. */
    float base = mix(0.35, 0.5, vOpen * vFade);
    gl_FragColor = vec4(col, base * weight * uOpacity * vWeight * vFade);
  }
`;

/* Señal viajera: un sprite por arista activa. El vertex shader lo desplaza a
   lo largo de la arista con el tiempo; el fundido sin(π·p) evita que aparezca
   o desaparezca de golpe en los extremos. */
/* La señal viaja de un extremo al otro de la arista. Cuando la arista une dos
   lóbulos separados, hay que transformar los DOS extremos —cada uno con el
   desplazamiento y el aumento de su pieza— y solo después interpolar entre
   ellos. Interpolar antes y transformar después funcionaba mientras el único
   efecto era una traslación; con el aumento deja de funcionar, porque la
   composición ya no es afín en el parámetro y la señal se despegaría del cable
   justo en el caso que importa. */
const sparkVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uSize;
  uniform float uAspect;
  uniform vec2  uStretch;

  attribute vec3  aEnd;
  attribute vec2  aSeed;   // x: fase, y: sorteo del periodo
  attribute float aLobe;
  attribute float aOther;

  ${atlasChunk}

  varying float vViewZ;
  varying float vEnvelope;
  varying float vWeight;
  varying float vFade;
  varying vec3  vAccent;

  void main() {
    float period = 3.0 + 2.0 * aSeed.y;   // 3–5 s por trayecto
    float p = fract(uTime / period + aSeed.x);
    vEnvelope = sin(3.14159265 * p);

    int k = int(aLobe + 0.5);
    int o = int(aOther + 0.5);
    vWeight = max(uWeight[k], uWeight[o]);
    vAccent = mix(uAccentOf[k], uAccentOf[o], p);

    vec2 gap = uOffset[k] - uOffset[o];
    float taut = 1.0 - smoothstep(uStretch.x, uStretch.y, length(vec2(gap.x, gap.y / uAspect)));
    vFade = taut * taut;

    vec4 mvA = modelViewMatrix * vec4(position, 1.0);
    vec4 mvB = modelViewMatrix * vec4(aEnd, 1.0);
    vec4 clipA = projectionMatrix * mvA;
    vec4 clipB = projectionMatrix * mvB;

    /* Los extremos ya transformados definen el cable tal y como se ve; la señal
       es un punto de ESE segmento. La profundidad se interpola aparte, sobre el
       clip original, para que el realce y el orden aparente sigan siendo los
       de la nube. */
    vec2 ndc = mix(atlasNdc(clipA.xy / clipA.w, k), atlasNdc(clipB.xy / clipB.w, o), p);
    vec4 clip = mix(clipA, clipB, p);

    vViewZ = -mix(mvA.z, mvB.z, p);
    gl_PointSize = uSize * uScale / max(vViewZ, 0.001) * mix(uZoom[k], uZoom[o], p);
    gl_Position = vec4(ndc * clip.w, clip.z, clip.w);
  }
`;

const sparkFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec2  uDepth;
  uniform float uOpacity;
  uniform float uSparks;  // 0 con movimiento reducido: sin señales congeladas

  varying float vViewZ;
  varying float vEnvelope;
  varying float vWeight;
  varying float vFade;
  varying vec3  vAccent;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float fall = clamp((0.5 - d) / 0.38, 0.0, 1.0);
    float t = clamp((uDepth.y - vViewZ) / max(uDepth.y - uDepth.x, 0.0001), 0.0, 1.0);
    float weight = 0.45 + 0.55 * t;
    float alpha = 0.9 * vEnvelope * weight * uOpacity * fall * fall * uSparks * vWeight * vFade;
    if (alpha <= 0.002) discard;
    vec3 sparkColor = mix(vAccent, vec3(1.0), 0.62);
    gl_FragColor = vec4(sparkColor, alpha);
  }
`;

/* ─────────────────────────────────────────────────────────────────────────
   La huella: dónde estaba la pieza que se ha ido.

   El lóbulo se va de verdad —sus puntos se trasladan— así que el hueco en el
   cuerpo existe desde siempre. El problema es que con mezcla ADITIVA un hueco
   es solo ausencia de luz: no se puede dibujar oscuridad, y sobre un cuerpo que
   además se encoge y baja a WEIGHT_FLOOR mientras la pieza está fuera, esa
   ausencia no se lee como «falta esta parte» sino como un cerebro algo más
   pequeño.

   Así que el vacío se marca con lo único que la mezcla aditiva permite: luz. La
   pieza que viaja se dibuja UNA SEGUNDA VEZ en su posición de origen, tenue y
   con su acento, y aparece a medida que se separa. Es el volumen íntegro
   transparentándose por detrás con esa parte señalada — y como los haces ya
   viajan del cuerpo a la pieza, el ojo ata los tres: el hueco, el cable y el
   lóbulo que está fuera.

   Va en su propia pasada y no dentro de los puntos porque la misma partícula
   tiene que aparecer en dos sitios a la vez, en su destino y en su origen, y un
   vértice solo puede ocupar una posición por dibujado. */
const ghostVertexShader = /* glsl */ `
  attribute float aLobe;

  uniform float uSize;
  uniform float uScale;
  uniform vec2  uDepth;

  ${atlasChunk}

  uniform vec2 uHome;   // desplazamiento del cuerpo: donde la pieza estaba

  varying float vViewZ;
  varying float vGhost;
  varying vec3  vAccent;

  void main() {
    int k = int(aLobe + 0.5);
    vGhost = uLift[k];
    vAccent = uAccentOf[k];

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewZ = -mv.z;
    vec4 clip = projectionMatrix * mv;

    /* Las cinco piezas que siguen dentro no dejan huella: ya están ahí. Se
       descartan en el vértice —fuera del volumen de recorte y con tamaño
       cero— en vez de en el fragmento, que es donde costaría. */
    if (vGhost <= 0.002) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      return;
    }

    float tz = clamp((uDepth.y - vViewZ) / max(uDepth.y - uDepth.x, 0.0001), 0.0, 1.0);
    /* Sin uZoom: la huella conserva el tamaño que la pieza tenía DENTRO del
       volumen. Es el hueco que dejó, no una copia de la pieza aumentada. */
    gl_PointSize = uSize * uScale / max(vViewZ, 0.001) * mix(0.86, 1.14, tz);

    /* En reposo todas las piezas comparten el desplazamiento del cuerpo y no
       hay aumento, así que atlasNdc con lift 0 se reduce a esta suma: es
       exactamente la posición que ocupaba la pieza antes de salir. */
    vec2 ndc = clip.xy / clip.w + uHome;
    gl_Position = vec4(ndc * clip.w, clip.z, clip.w);
  }
`;

const ghostFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec2  uDepth;
  uniform float uOpacity;

  varying float vViewZ;
  varying float vGhost;
  varying vec3  vAccent;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.14, d);
    if (alpha <= 0.001) discard;

    float t = clamp((uDepth.y - vViewZ) / max(uDepth.y - uDepth.x, 0.0001), 0.0, 1.0);
    vec3 cFar  = vec3(0.322, 0.145, 0.404);
    vec3 cNear = vec3(0.851, 0.722, 0.902);
    vec3 col = mix(cFar, cNear, pow(t, 1.4));
    /* Más acento que el tejido en reposo: la huella tiene que decir DE QUIÉN es
       el hueco, y el único vínculo con la pieza que está lejos es el color. */
    col = mix(col, vAccent, 0.5);

    float weight = 0.45 + 0.55 * t;
    gl_FragColor = vec4(col, alpha * weight * uOpacity * vGhost);
  }
`;

/* Qué fracción del brillo normal tiene la huella. Calibrado rasterizando la
   nube real, y el margen es estrecho por los dos lados:

     0.17  invisible — indistinguible de no tenerla
     0.25  el hueco se lee: la silueta original vuelve entera y esa zona queda
           a la mitad de brillo que el tejido de al lado
     0.45  se pasa de rosca — rellena el hueco y el cerebro parece MÁS completo,
           que es exactamente lo contrario de lo que hay que contar

   La referencia es WEIGHT_FLOOR (0.52), que es lo que vale el tejido que se
   queda mientras hay una pieza fuera: la huella tiene que quedar claramente por
   debajo de eso o deja de leerse como vacío. */
const GHOST_ALPHA = 0.25;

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

/* Constante de tiempo del seguidor de la escena: ~0.12 s. El estado que llega
   por props es el DESTINO, no la pose. Perseguirlo en vez de copiarlo hace dos
   cosas a la vez: le da inercia a la pieza —viaja, no sigue al dedo— y absorbe
   el scroll a saltos de una rueda de ratón, que llega en escalones de 100 px.
   Con movimiento reducido no hay persecución: la pose es el destino. */
const FOLLOW_RATE = 8.5;

export type BrainModelProps = {
  /** Destino de la escena. Se lee en cada frame; no dispara renders de React. */
  stage: React.RefObject<AtlasStage>;
  reducedMotion: boolean;
};

function BrainModelInner({ stage, reducedMotion }: BrainModelProps) {
  const groupRef = useRef<Group>(null);
  const idle = useRef(0);
  const lastOpen = useRef(0);
  const transit = useRef(0);
  const { points: positions, lobes } = use(loadCloud());
  const { size, viewport } = useThree();

  /* Pose actual: persigue al destino que llega en `stage`. Vive en refs porque
     cambia en cada frame y no tiene por qué pasar por React. */
  const settled = useRef(false);
  const pose = useRef({
    lift: new Float64Array(6),
    zoom: new Float64Array(6).fill(1),
    tint: new Float64Array(6),
    weight: new Float64Array(6).fill(1),
    body: { x: 0.5, y: 0.5 },
    diameter: 0,
  });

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

    /* Centroide de cada lóbulo, relativo al centroide global: es el punto que
       useFrame lleva hasta el centro de su ranura. Sin restarlo, lo que se
       colocaría en la ranura sería el centro del cerebro entero y cada pieza
       caería desviada por lo que su masa esté descentrada — hasta 64 px. */
    const lobeAcc = Array.from({ length: 6 }, () => [0, 0, 0, 0]);
    for (let i = 0, k = 0; i < positions.length; i += 3, k++) {
      const l = lobes[k];
      lobeAcc[l][0] += positions[i] - cx;
      lobeAcc[l][1] += positions[i + 1] - cy;
      lobeAcc[l][2] += positions[i + 2] - cz;
      lobeAcc[l][3]++;
    }
    const lobeCenter = lobeAcc.map(([x, y, z, c]) =>
      c ? ([x / c, y / c, z / c] as const) : ([0, 0, 0] as const),
    );

    return {
      scale,
      sweep,
      lobeCenter,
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
  }, [lobes, positions]);

  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(positions, 3));
    g.setAttribute("aLobe", new BufferAttribute(Float32Array.from(lobes), 1));
    return g;
  }, [lobes, positions]);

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

    /* Haces: de cada par de lóbulos, las fibras más cortas. */
    const byPair = new Map<number, { edge: number; d2: number }[]>();
    edges.forEach(([i, j], e) => {
      const a = lobes[i];
      const b = lobes[j];
      if (a === b) return;
      const key = Math.min(a, b) * 10 + Math.max(a, b);
      const dx = positions[i * 3] - positions[j * 3];
      const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
      const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
      const list = byPair.get(key);
      const entry = { edge: e, d2: dx * dx + dy * dy + dz * dz };
      if (list) list.push(entry);
      else byPair.set(key, [entry]);
    });
    const bundle = new Set<number>();
    for (const list of byPair.values()) {
      if (list.length < BUNDLE_MIN_FIBRES) continue;
      list.sort((a, b) => a.d2 - b.d2);
      for (const { edge } of list.slice(0, BUNDLE_PER_PAIR)) bundle.add(edge);
    }

    /* Cada vértice lleva su lóbulo Y el del otro extremo: con los dos, el
       vertex shader sabe cuánto se ha estirado la fibra sin necesidad de
       comunicar nada entre vértices. */
    const linePos = new Float32Array(edges.length * 6);
    const lineLobe = new Float32Array(edges.length * 2);
    const lineOther = new Float32Array(edges.length * 2);
    const lineKeep = new Float32Array(edges.length * 2);
    edges.forEach(([i, j], e) => {
      linePos[e * 6] = positions[i * 3];
      linePos[e * 6 + 1] = positions[i * 3 + 1];
      linePos[e * 6 + 2] = positions[i * 3 + 2];
      linePos[e * 6 + 3] = positions[j * 3];
      linePos[e * 6 + 4] = positions[j * 3 + 1];
      linePos[e * 6 + 5] = positions[j * 3 + 2];
      lineLobe[e * 2] = lobes[i];
      lineLobe[e * 2 + 1] = lobes[j];
      lineOther[e * 2] = lobes[j];
      lineOther[e * 2 + 1] = lobes[i];
      const holds = lobes[i] === lobes[j] || bundle.has(e) ? 1 : 0;
      lineKeep[e * 2] = holds;
      lineKeep[e * 2 + 1] = holds;
    });
    const lines = new BufferGeometry();
    lines.setAttribute("position", new BufferAttribute(linePos, 3));
    lines.setAttribute("aLobe", new BufferAttribute(lineLobe, 1));
    lines.setAttribute("aOther", new BufferAttribute(lineOther, 1));
    lines.setAttribute("aKeep", new BufferAttribute(lineKeep, 1));

    /* Señales: el sorteo usa el índice de arista, así la selección y las
       fases no cambian entre cargas. Las fibras que unen dos lóbulos llevan
       muchas más porque, con el atlas abierto, son las únicas que quedan a la
       vista: 4 de cada 5 aristas transfronterizas frente a 1 de cada 8 de las
       interiores. El presupuesto total apenas se mueve (≈550). */
    const active: number[] = [];
    for (let e = 0; e < edges.length; e++) {
      const [i, j] = edges[e];
      if (lobes[i] !== lobes[j] && !bundle.has(e)) continue;
      const rate = bundle.has(e) ? SPARK_FRAC_BUNDLE : SPARK_FRAC;
      if (hash(e + 123457) < rate) active.push(e);
    }
    const start = new Float32Array(active.length * 3);
    const end = new Float32Array(active.length * 3);
    const seed = new Float32Array(active.length * 2);
    const sparkLobe = new Float32Array(active.length);
    const sparkOther = new Float32Array(active.length);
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
      sparkLobe[m] = lobes[i];
      sparkOther[m] = lobes[j];
    });
    const sparks = new BufferGeometry();
    sparks.setAttribute("position", new BufferAttribute(start, 3));
    sparks.setAttribute("aEnd", new BufferAttribute(end, 3));
    sparks.setAttribute("aSeed", new BufferAttribute(seed, 2));
    sparks.setAttribute("aLobe", new BufferAttribute(sparkLobe, 1));
    sparks.setAttribute("aOther", new BufferAttribute(sparkOther, 1));

    return { lines, sparks };
  }, [lobes, positions]);

  const materialRef = useRef<ShaderMaterial>(null);
  const lineMaterialRef = useRef<ShaderMaterial>(null);
  const sparkMaterialRef = useRef<ShaderMaterial>(null);
  const ghostMaterialRef = useRef<ShaderMaterial>(null);
  /* Los tres materiales COMPARTEN los objetos de uniform de la separación: son
     el mismo estado físico visto por tres sistemas de dibujo, y compartirlos
     hace imposible que un cable se quede en un sitio y su lóbulo en otro. */
  const shared = useMemo(
    () => ({
      uOffset: { value: new Float32Array(12) },
      uAnchor: { value: new Float32Array(12) },
      uZoom: { value: new Float32Array(6).fill(1) },
      uLift: { value: new Float32Array(6) },
      uTint: { value: new Float32Array(6) },
      uWeight: { value: new Float32Array(6).fill(1) },
      uAccentOf: {
        value: Float32Array.from(
          LOBE_ACCENTS.flatMap((c) => [c.r, c.g, c.b]),
        ),
      },
      /* Desplazamiento del cuerpo. Lo usa la huella para volver a dibujar la
         pieza que se ha ido en el sitio que ocupaba. */
      uHome: { value: new Float32Array(2) },
      uAspect: { value: 1 },
      /* Una fibra que cruza media lámina no es tejido, es alambre. La ventana
         la decide la maqueta y llega en la escena (§ lib/atlas.ts), porque las
         distancias no son las mismas en la lámina, en la espina y en el
         recorrido. */
      uStretch: { value: [0.5, 0.72] },
    }),
    [],
  );
  const uniforms = useMemo(
    () => ({
      ...shared,
      uTime: { value: 0 },
      uTransit: { value: 0 },
      uSize: { value: 0.0196 },
      uScale: { value: 600 },
      uYRange: { value: [0, 1] },
      uXRange: { value: [0, 1] },
      uDepth: { value: [CAMERA_Z - 1, CAMERA_Z + 1] },
      uOpacity: { value: 0.85 },
    }),
    [shared],
  );
  const lineUniforms = useMemo(
    () => ({
      ...shared,
      uDepth: { value: [CAMERA_Z - 1, CAMERA_Z + 1] },
      uOpacity: { value: 0.85 },
    }),
    [shared],
  );
  const ghostUniforms = useMemo(
    () => ({
      ...shared,
      uSize: { value: 0.0196 },
      uScale: { value: 600 },
      uDepth: { value: [CAMERA_Z - 1, CAMERA_Z + 1] },
      uOpacity: { value: 0 },
    }),
    [shared],
  );
  const sparkUniforms = useMemo(
    () => ({
      ...shared,
      uTime: { value: 0 },
      uSize: { value: 0.0398 },
      uScale: { value: 600 },
      uDepth: { value: [CAMERA_Z - 1, CAMERA_Z + 1] },
      uOpacity: { value: 0.85 },
      uSparks: { value: 1 },
    }),
    [shared],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    /* El volumen no gira. Lo único que se mueve por su cuenta es un balanceo de
       ±1.1°, por debajo del umbral en que se lee como rotación, para que las
       piezas respiren y no parezcan una captura de pantalla. Antes el ángulo
       era la forma de presentar la disciplina activa; ahora la disciplina se
       presenta separándose, que es una afirmación mucho más clara. */
    if (!reducedMotion) idle.current += dt;
    const theta = reducedMotion ? 0 : Math.sin(idle.current * 0.21) * 0.019;
    const sin = Math.sin(theta);
    const cos = Math.cos(theta);
    const sin2 = 2 * sin * cos;
    const cos2 = cos * cos - sin * sin;

    /* La pose persigue al destino. Dos excepciones, y las dos por la misma
       razón —no hay nada que perseguir todavía—: con movimiento reducido, y en
       el primer frame, donde la escena tiene que NACER colocada. Sin lo
       segundo, el cerebro entraba deslizándose desde el centro de la caja
       porque la pose empieza en su valor por defecto, no en el destino. */
    const target = stage.current;
    const p = pose.current;
    const snap = reducedMotion || !settled.current;
    const follow = snap ? 1 : 1 - Math.exp(-dt * FOLLOW_RATE);
    let open = 0;
    for (let i = 0; i < 6; i++) {
      p.lift[i] += (target.lift[i] - p.lift[i]) * follow;
      p.zoom[i] += (target.zoom[i] - p.zoom[i]) * follow;
      p.tint[i] += (target.tint[i] - p.tint[i]) * follow;
      p.weight[i] += (target.weight[i] - p.weight[i]) * follow;
      if (p.lift[i] > open) open = p.lift[i];
    }
    p.body.x += (target.body.x - p.body.x) * follow;
    p.body.y += (target.body.y - p.body.y) * follow;
    p.diameter += (target.diameter - p.diameter) * follow;

    /* Velocidad real de separación, suavizada: de aquí sale la amplitud del
       barrido. Si nada se mueve —dentro o fuera— no hay barrido, y colocarse
       de golpe en el primer frame no es moverse. */
    if (snap) {
      lastOpen.current = open;
      transit.current = 0;
    } else {
      const speed = Math.abs(open - lastOpen.current) / Math.max(dt, 1e-4);
      lastOpen.current = open;
      transit.current +=
        (Math.min(1, speed / 1.2) - transit.current) * (1 - Math.exp(-dt * 5));
    }
    settled.current = true;

    /* Escala del volumen: se pide un DIÁMETRO en píxeles y de ahí sale todo.
       El tamaño del punto va detrás para que la densidad no dependa de lo
       grande que se dibuje —gl_PointSize no lo hace solo— y la opacidad
       compensa por área cuando el punto choca con su suelo. */
    const boxW = size.width;
    const boxH = size.height || 1;
    const dPx = p.diameter * boxW;
    const renderScale = (dPx * FRAME) / (2 * fit.sweep * boxH);
    const idealPx = POINT_PX_PER_D * dPx;
    const drawPx = Math.max(POINT_PX_FLOOR, idealPx);
    const flux = (idealPx / drawPx) ** 2;
    const scalePx = (boxH * viewport.dpr * CAMERA_Z) / FRAME;

    /* Densidad constante durante el balanceo: la opacidad sigue a la anchura
       proyectada para que la vista frontal, más estrecha, no se encienda. */
    const varX =
      fit.width.xx * cos * cos + fit.width.zz * sin * sin + fit.width.xz * sin2;
    const opacity = 0.85 * Math.sqrt(Math.max(varX, 0) / fit.width.max);
    const depth: [number, number] = [
      CAMERA_Z - fit.sweep * renderScale,
      CAMERA_Z + fit.sweep * renderScale,
    ];

    /* Deriva del centro visual: solo tiene sentido con el volumen íntegro. Con
       una pieza fuera, la composición la fija la maqueta. */
    const { gain, x1, x2, y1, y2 } = fit.drift;
    const driftX = -renderScale * gain * (x1 * sin2 + x2 * cos2) * (1 - open);
    const driftY = -renderScale * gain * (y1 * sin + y2 * cos) * (1 - open);

    /* Dónde va cada pieza. Se resta el centroide del lóbulo YA PROYECTADO —con
       su división de perspectiva, que varía un 5% entre la pieza de delante y
       la de detrás— porque lo que tiene que caer en el destino es la pieza, no
       el centro del cerebro.

       En reposo todas comparten el mismo desplazamiento, el del cuerpo: por eso
       el volumen se lee íntegro y su tejido interior no se estira. Al levantar
       una, su desplazamiento se interpola hacia el destino, y como la diferencia
       entre dos desplazamientos es exactamente lo que se ha estirado el tejido
       que las une, las fibras saben solas cuánto ceder. */
    const aspect = boxW / boxH;
    const offset = shared.uOffset.value;
    const anchor = shared.uAnchor.value;
    const zoom = shared.uZoom.value;
    const lift = shared.uLift.value;
    const tint = shared.uTint.value;
    const weight = shared.uWeight.value;
    const bodyX = 2 * p.body.x - 1;
    const bodyY = 1 - 2 * p.body.y;
    for (let lobe = 0; lobe < 6; lobe++) {
      const c = fit.lobeCenter[lobe];
      const rx = c[0] * cos + c[2] * sin;
      const rz = -c[0] * sin + c[2] * cos;
      const w = CAMERA_Z - renderScale * rz;
      const projX = (2 * (driftX + renderScale * rx) * CAMERA_Z) / (FRAME * aspect * w);
      const projY = (2 * (driftY + renderScale * c[1]) * CAMERA_Z) / (FRAME * w);

      const s = SLOT_OF_LOBE[lobe];
      const slot = target.slots[s];
      const l = p.lift[s];
      const ox = bodyX + (2 * slot.x - 1 - projX - bodyX) * l;
      const oy = bodyY + (1 - 2 * slot.y - projY - bodyY) * l;
      offset[lobe * 2] = ox;
      offset[lobe * 2 + 1] = oy;
      anchor[lobe * 2] = projX + ox;
      anchor[lobe * 2 + 1] = projY + oy;
      zoom[lobe] = p.zoom[s];
      lift[lobe] = l;
      tint[lobe] = p.tint[s];
      /* El suelo se impone aquí y no en quien conduce: es una invariante del
         render, no una preferencia de la sección. */
      weight[lobe] = Math.max(WEIGHT_FLOOR, Math.min(1, p.weight[s]));
    }
    shared.uHome.value[0] = bodyX;
    shared.uHome.value[1] = bodyY;
    shared.uAspect.value = aspect;
    shared.uStretch.value = target.stretch as unknown as number[];

    const material = materialRef.current;
    if (material) {
      if (!reducedMotion) material.uniforms.uTime.value += dt;
      material.uniforms.uTransit.value = reducedMotion ? 0 : transit.current;
      material.uniforms.uSize.value = (drawPx * FRAME) / boxH;
      material.uniforms.uScale.value = scalePx;
      material.uniforms.uYRange.value = [fit.yRange[0], fit.yRange[1]];
      material.uniforms.uXRange.value = [fit.xRange[0], fit.xRange[1]];
      material.uniforms.uDepth.value = depth;
      material.uniforms.uOpacity.value = opacity * flux;
    }

    const lineMaterial = lineMaterialRef.current;
    if (lineMaterial) {
      lineMaterial.uniforms.uDepth.value = depth;
      /* Sin compensación de flujo: una línea mide 1 px de ancho pase lo que
         pase —gl.lineWidth mayor que 1 no existe en WebGL—, así que su densidad
         no sube cuando el volumen se dibuja pequeño. */
      lineMaterial.uniforms.uOpacity.value = opacity;
    }

    const ghostMaterial = ghostMaterialRef.current;
    if (ghostMaterial) {
      ghostMaterial.uniforms.uSize.value = (drawPx * FRAME) / boxH;
      ghostMaterial.uniforms.uScale.value = scalePx;
      ghostMaterial.uniforms.uDepth.value = depth;
      ghostMaterial.uniforms.uOpacity.value = opacity * flux * GHOST_ALPHA;
    }

    const sparkMaterial = sparkMaterialRef.current;
    if (sparkMaterial && material) {
      /* Mismo reloj que los puntos: las señales se congelan junto al pulso. */
      sparkMaterial.uniforms.uTime.value = material.uniforms.uTime.value;
      sparkMaterial.uniforms.uSize.value = (drawPx * SPARK_RATIO * FRAME) / boxH;
      sparkMaterial.uniforms.uScale.value = scalePx;
      sparkMaterial.uniforms.uDepth.value = depth;
      sparkMaterial.uniforms.uOpacity.value = opacity * flux;
      sparkMaterial.uniforms.uSparks.value = reducedMotion ? 0 : 1;
    }

    const group = groupRef.current;
    if (!group) return;

    group.rotation.y = theta;
    group.scale.setScalar(renderScale);
    group.position.x = driftX;
    group.position.y = driftY;
  });

  const centerOffset = [
    -fit.center[0],
    -fit.center[1],
    -fit.center[2],
  ] as const;

  return (
    <group ref={groupRef} scale={fit.scale}>
      {/* La huella va primera: es lo que se queda detrás. Con mezcla aditiva el
          orden no cambia el color —la suma es conmutativa y ninguna pasada
          escribe profundidad—, pero el que lee esto tiene que encontrarla donde
          está en la escena. */}
      <points geometry={geometry} frustumCulled={false} position={centerOffset}>
        <shaderMaterial
          ref={ghostMaterialRef}
          uniforms={ghostUniforms}
          vertexShader={ghostVertexShader}
          fragmentShader={ghostFragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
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
