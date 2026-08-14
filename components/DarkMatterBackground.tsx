"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* ─────────────────────────────────────────────────────────────────────────
   Fondo "materia oscura": velos.

   Antes esto era fBm con doble domain warping — filamentos por todas partes,
   inquietos y compitiendo con el titular. La lectura ahora es la contraria:
   un vacío ciruela profundo (el mismo degradado de la vista ComingSoon) con
   dos o tres cortinas de luz muy anchas y muy suaves que derivan despacio.
   La elegancia sale de la contención: formas grandes, periodos largos y casi
   nada de frecuencia alta.

   El cursor ya no deforma el campo: solo lo desplaza en paralaje unos pocos
   por ciento, como mirar las cortinas desde un ángulo ligeramente distinto.
   ───────────────────────────────────────────────────────────────────────── */

/* El plano se emite directamente en clip space, así que el shader es
   independiente de la cámara y siempre cubre el viewport exacto. */
const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2  uRes;
  uniform vec2  uMouse;    // posición suavizada del cursor, 0..1
  uniform float uPointer;  // 0 sin cursor sobre la página, 1 con cursor

  varying vec2 vUv;

  /* Simplex noise 2D (Ashima / Stefan Gustavson) — sin los artefactos en
     rejilla del value noise clásico, que a estas frecuencias tan bajas se
     verían como cuadrícula. */
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                       -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                            + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
                            dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x  = 2.0 * fract(p * C.www) - 1.0;
    vec3 h  = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x  = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  /* Dos octavas y no más: la tercera ya introduce detalle del tamaño de la
     tipografía y produce aliasing bajo el h1. */
  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < OCTAVES; i++) {
      value += amp * snoise(p);
      p = p * 2.03 + vec2(7.31, 3.17);
      amp *= 0.5;
    }
    return value;
  }

  /* Una cortina: distancia a una recta inclinada, curvada por ruido de muy
     baja frecuencia y con caída gaussiana. La gaussiana (y no un smoothstep)
     es lo que evita que se vea el borde de la cortina. */
  float veil(vec2 p, float angle, float offset, float width, float bend, float t) {
    float c = cos(angle);
    float s = sin(angle);
    vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    float curve = snoise(vec2(q.x * 0.55, t)) * bend;
    float d = q.y - offset - curve;
    return exp(-(d * d) / (width * width));
  }

  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

    /* Paralaje global del cursor: un desplazamiento uniforme del 7% del
       campo, sin caída local. Sin punto de anclaje no hay sensación de que
       el cursor agarre nada — solo de que la escena tiene profundidad. */
    vec2 pp = p - (uMouse - 0.5) * uPointer * 0.07;

    float t = uTime * 0.050;

    /* Base: el mismo degradado en diagonal que la vista ComingSoon
       (#3D1A4E → #2A0E3F → #1E0A2E). El parámetro va de 0 en la esquina
       superior izquierda a 1 en la inferior derecha; vUv.y va invertida
       respecto al "to-br" de CSS. */
    float g = clamp((vUv.x + (1.0 - vUv.y)) * 0.5, 0.0, 1.0);
    vec3 cTop = vec3(0.239, 0.102, 0.306);
    vec3 cMid = vec3(0.165, 0.055, 0.247);
    vec3 cBot = vec3(0.118, 0.039, 0.180);
    vec3 col = mix(cTop, cMid, smoothstep(0.0, 0.55, g));
    col = mix(col, cBot, smoothstep(0.45, 1.0, g));

    /* Tres cortinas de anchos y ángulos distintos. Los periodos son primos
       entre sí para que el conjunto no vuelva nunca a la misma pose. */
    float v1 = veil(pp, -0.38,  0.30, 0.24, 0.16, t);
    float v2 = veil(pp,  0.22, -0.28, 0.32, 0.12, t * 0.79 + 11.0);
    float v3 = veil(pp, -0.10,  0.62, 0.18, 0.10, t * 1.31 + 4.0);

    float veils = v1 * 0.55 + v2 * 0.40 + v3 * 0.28;

    /* Textura de muy baja frecuencia: sin ella las cortinas son gaussianas
       perfectas y se leen como un degradado de Photoshop. */
    veils *= 0.80 + 0.35 * fbm(pp * 1.2 + vec2(t * 0.6, -t * 0.4));

    /* Respiración lenta del conjunto — 39 s de periodo, por debajo del umbral
       en que el ojo detecta el ciclo pero ya perceptible como "vivo". */
    veils *= 0.92 + 0.08 * sin(uTime * 0.16);

    /* Despeje central: el bloque de texto necesita fondo plano. Las cortinas
       se atenúan a un 10% ahí y recuperan hacia los bordes, que es donde
       queremos el interés visual. El radio y el suelo no son estéticos sino de
       contraste: con un despeje más estrecho (0.70) el párrafo caía por debajo
       de 4.5:1 en los extremos horizontales de su caja, no en el centro. */
    float rad = length((vUv - vec2(0.5, 0.52)) * vec2(aspect, 1.0));
    float clear = smoothstep(0.10, 0.90, rad);
    veils *= mix(0.10, 1.0, clear);

    col += vec3(0.678, 0.455, 0.765) * veils * 0.42;              // #AD74C3
    col += vec3(0.851, 0.722, 0.902) * pow(veils, 2.4) * 0.16;    // #D9B8E6

    /* Barrido de escaneo: una banda estrecha de luz que cruza el campo en
       diagonal cada 15 s y pasa la mitad del ciclo fuera de pantalla. Es el
       mismo gesto que el destello que recorre la hairline de ComingSoon.

       Un único evento periódico en vez de movimiento continuo: es lo que hace
       que el fondo se lea como animado sin volverse inquieto. El rango de
       -1.6 a 1.6 excede el del eje (±0.7), así que el salto del fract() ocurre
       siempre con la banda fuera del encuadre y nunca se ve cortar. */
    float axis = dot(vUv - 0.5, normalize(vec2(0.82, -0.57)));
    float sweepPos = fract(uTime / 15.0) * 3.2 - 1.6;
    /* a*a y no pow(a, 2.0): pow() con base negativa es indefinido en GLSL. */
    float a = (axis - sweepPos) / 0.055;
    /* Máscara propia y más ancha que la de las cortinas: el barrido es luz
       puntual y concentrada, así que hace más daño al contraste por unidad de
       brillo. Con la máscara de las cortinas el párrafo caía a 3.84:1 durante
       el segundo en que la banda cruza el texto. */
    float sweep = exp(-a * a) * mix(0.06, 1.0, smoothstep(0.05, 1.05, rad));

    /* El barrido no pinta una línea encima del fondo: enciende el material que
       ya está ahí. Al multiplicar por veils revela la estructura de las
       cortinas en lugar de taparla, y sobre el vacío casi no deja rastro. */
    col += vec3(0.851, 0.722, 0.902) * sweep * (0.05 + veils * 0.55);

    /* Halo del cursor: radio ancho (sigma ~0.95 en unidades de pantalla) y
       amplitud baja. Debe notarse al mover el ratón despacio y pasar
       desapercibido si no se mueve. */
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
    float d = length(p - m);
    col += vec3(0.478, 0.227, 0.557) * uPointer * exp(-d * d * 1.1) * 0.10;

    /* Viñeta: misma elipse y mismo color que la de ComingSoon
       (rgba(15,4,24,0.55) desde el 40% hacia fuera). */
    float vd = length((vUv - vec2(0.5, 0.55)) / vec2(0.75, 0.65));
    col = mix(col, vec3(0.059, 0.016, 0.094),
              smoothstep(0.40, 1.05, vd) * 0.55);

    /* Grano: en el rango ciruela oscuro los degradados bandean bastante más
       que en el resto de la gama, y a 8 bits se ve. */
    float grain = fract(sin(dot(vUv * uRes, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) * 0.028;

    /* Por construcción nada supera ~0.7, pero el clamp deja la garantía
       escrita en vez de depender de que nadie suba una amplitud. */
    gl_FragColor = vec4(clamp(col, 0.0, 0.98), 1.0);
  }
`;

function Veils({ reducedMotion }: { reducedMotion: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { size, viewport, invalidate } = useThree();

  /* Objetivo del cursor y valor mostrado por separado: interpolar entre los
     dos es lo que da la inercia. Va en refs porque cambia cada frame y no
     debe provocar renders de React. */
  const target = useRef({ x: 0.5, y: 0.5, on: 0 });
  const current = useRef({ x: 0.5, y: 0.5, on: 0 });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uPointer: { value: 0 },
    }),
    [],
  );

  useEffect(() => {
    uniforms.uRes.value.set(
      size.width * viewport.dpr,
      size.height * viewport.dpr,
    );
    /* Necesario para el caso frameloop="demand": sin esto el redimensionado
       no repintaría y la viñeta quedaría con el aspecto anterior. */
    invalidate();
  }, [size, viewport.dpr, uniforms, invalidate]);

  useEffect(() => {
    if (reducedMotion) return;

    const onMove = (e: PointerEvent) => {
      target.current.x = e.clientX / window.innerWidth;
      /* Y invertida: el origen del cursor está arriba y el de la UV abajo. */
      target.current.y = 1 - e.clientY / window.innerHeight;
      target.current.on = 1;
    };
    const onLeave = () => {
      target.current.on = 0;
    };

    /* En pantallas táctiles no hay cursor que seguir; escuchar solo pointer
       fino evita que un tap dispare el halo y luego lo deje congelado. */
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [reducedMotion]);

  useFrame((_, delta) => {
    const mat = material.current;
    if (!mat) return;

    /* Con motion reducido el campo queda fijo en una pose bonita en lugar de
       desaparecer: la composición se mantiene, se va el movimiento. */
    mat.uniforms.uTime.value = reducedMotion
      ? 12.0
      : mat.uniforms.uTime.value + Math.min(delta, 0.05);

    /* Lerp normalizado por delta para que la inercia sea la misma a 60 y a
       120 Hz. La base 0.05 da una constante de tiempo de ~340 ms: el campo
       llega tarde al cursor a propósito, que es lo que lo vuelve calmado. */
    const k = 1 - Math.pow(0.05, Math.min(delta, 0.05));
    current.current.x += (target.current.x - current.current.x) * k;
    current.current.y += (target.current.y - current.current.y) * k;
    current.current.on += (target.current.on - current.current.on) * k * 0.5;

    mat.uniforms.uMouse.value.set(current.current.x, current.current.y);
    mat.uniforms.uPointer.value = current.current.on;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthTest={false}
        depthWrite={false}
        defines={{ OCTAVES: "2" }}
      />
    </mesh>
  );
}

export default function DarkMatterBackground() {
  /* Este componente solo se carga con ssr:false, así que window existe ya en
     el primer render y frameloop puede decidirse antes de montar el canvas. */
  const [reducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const hostRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  /* El bucle de r3f reprograma requestAnimationFrame incondicionalmente
     mientras frameloop sea "always": no comprueba visibilidad. Sin esto, el
     shader seguía pintando una pasada a pantalla completa por frame durante el
     80% de la página donde el hero ni siquiera se ve, y también con la pestaña
     en segundo plano. */
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0 },
    );
    io.observe(el);

    const onVisibility = () =>
      setTabVisible(document.visibilityState === "visible");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const running = !reducedMotion && onScreen && tabVisible;

  return (
    <div ref={hostRef} className="absolute inset-0">
      <Canvas
        /* El shader es de baja frecuencia: por encima de 1.5x el DPR solo se
           gastan píxeles sin ganar detalle visible. */
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
        /* "demand" en lugar de "never": deja de consumir GPU pero permite
           repintar en un redimensionado, y el último frame sigue en pantalla. */
        frameloop={running ? "always" : "demand"}
        style={{ position: "absolute", inset: 0 }}
      >
        <Veils reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
