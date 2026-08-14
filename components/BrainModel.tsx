"use client";

import { memo, use, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  ShaderMaterial,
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
   ───────────────────────────────────────────────────────────────────────── */

const POINTS_URL = "/models/brain-points.bin";

/* Encuadre visible a z=0 con la cámara en z=5 y fov 38: 2·5·tan(19°). Si se
   toca la cámara en BrainCanvas hay que recalcular esto. */
const FOV = 38;
const FRAME = 2 * 5 * Math.tan((FOV / 2) * (Math.PI / 180));

/* Fracción del encuadre que ocupa la nube en su posición más ancha. Tiene que
   coincidir con FILL en BrainSection: de ahí sale dónde arrancan las ramas. */
const FILL = 0.96;

/* El pivote es el CENTROIDE de la nube, no el centro de su caja envolvente.

   La caja la fijan unos pocos puntos dispersos del borde que apenas se ven,
   así que centrar por ella deja la masa visible corrida hacia un lado. Medido
   sobre las 8.625 partículas girando en 36 ángulos, el desplazamiento del
   centro visual —ponderado por el mismo realce de profundidad que aplica el
   shader— es de 13.5px con el centro de la caja y de 5.3px con el centroide,
   sobre una caja de 563px. Con el centroide el desplazamiento de la masa
   cruda es exactamente 0 a cualquier ángulo; lo que queda es solo el sesgo
   que introduce el propio realce. */

/* Radio de barrido tomado en el percentil 99.9 en vez del máximo: 8 puntos
   sueltos no deben decidir el tamaño de toda la nube. Se salen un 1.5% del
   radio, que cabe de sobra en el 4% de margen que deja FILL. */
const SWEEP_PERCENTILE = 0.999;

/* Diámetro de cada punto en unidades de mundo YA ajustadas. Como fit.scale
   normaliza la nube a un tamaño fijo, esto no depende del modelo. Sale de
   querer ~3.2px con un canvas de 563: 3.2·5·tan(19°)/563. */
const POINT_SIZE = 0.0196;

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
  uniform float uScale;   // altura del canvas en píxeles / (2·tan(fov/2))
  uniform vec2  uYRange;  // mínimo y máximo de Y, para normalizar el pulso
  uniform vec2  uXRange;  // rango horizontal para iluminación direccional

  varying float vViewZ;
  varying float vNy;
  varying float vNx;

  void main() {
    vNy = (position.y - uYRange.x) / max(uYRange.y - uYRange.x, 0.0001);
    vNx = (position.x - uXRange.x) / max(uXRange.y - uXRange.x, 0.0001);

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewZ = -mv.z;

    /* Atenuación por perspectiva hecha a mano: un punto de diámetro uSize a
       distancia d ocupa uSize·uScale/d píxeles. */
    gl_PointSize = uSize * uScale / max(vViewZ, 0.001);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2  uDepth;   // distancia a cámara del punto más cercano y del más lejano
  uniform float uOpacity;

  varying float vViewZ;
  varying float vNy;
  varying float vNx;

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
    float weight = 0.45 + 0.55 * t + pulse * 0.5;

    gl_FragColor = vec4(col, alpha * weight * uOpacity);
  }
`;

function BrainModelInner({
  scrollRotation,
  reducedMotion,
}: {
  scrollRotation: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<Group>(null);
  const idle = useRef(0);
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

    /* Se ordenan los radios para poder tomar el percentil en vez del máximo. */
    const radii = new Float64Array(n);
    for (let i = 0, k = 0; i < positions.length; i += 3, k++) {
      radii[k] = Math.hypot(positions[i] - cx, positions[i + 2] - cz);
    }
    radii.sort();
    const sweep = radii[Math.min(n - 1, Math.floor(n * SWEEP_PERCENTILE))];

    const halfHeight = Math.max(maxY - cy, cy - minY);
    const scale = (FRAME * FILL) / 2 / (Math.max(sweep, halfHeight) || 1);

    return {
      scale,
      center: [cx, cy, cz] as const,
      /* Sin desplazar ni escalar: el shader normaliza sobre `position`, que es
         el atributo crudo, no la posición transformada. */
      yRange: [minY, maxY] as const,
      xRange: [minX, maxX] as const,
      /* Distancia a cámara del punto más cercano y del más lejano, ya en
         unidades escaladas: con eso el degradado de profundidad usa el rango
         real de la nube en vez de constantes a ojo. */
      depth: [5 - sweep * scale, 5 + sweep * scale] as const,
    };
  }, [positions]);

  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(positions, 3));
    return g;
  }, [positions]);

  const materialRef = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: POINT_SIZE },
      uScale: { value: 600 },
      uYRange: { value: [0, 1] },
      uXRange: { value: [0, 1] },
      uDepth: { value: [4, 6] },
      uOpacity: { value: 0.85 },
    }),
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const material = materialRef.current;

    if (material) {
      if (!reducedMotion) material.uniforms.uTime.value += dt;
      /* El tamaño en píxeles depende de la resolución del canvas, así que se
         recalcula: si no, al redimensionar los puntos cambiarían de grosor
         aparente. */
      material.uniforms.uScale.value =
        (size.height * viewport.dpr) /
        (2 * Math.tan((FOV / 2) * (Math.PI / 180)));
      material.uniforms.uYRange.value = [fit.yRange[0], fit.yRange[1]];
      material.uniforms.uXRange.value = [fit.xRange[0], fit.xRange[1]];
      material.uniforms.uDepth.value = [fit.depth[0], fit.depth[1]];
    }

    const group = groupRef.current;
    if (!group) return;

    /* Giro ambiental muy lento cuando la página está quieta, más la rotación
       dirigida por el recorrido de scroll. */
    if (!reducedMotion) idle.current += dt * 0.055;
    group.rotation.y = idle.current + scrollRotation.get();

  });

  return (
    <group ref={groupRef} scale={fit.scale}>
      <points
        geometry={geometry}
        frustumCulled={false}
        position={[-fit.center[0], -fit.center[1], -fit.center[2]]}
      >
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
    </group>
  );
}

export const BrainModel = memo(BrainModelInner);
