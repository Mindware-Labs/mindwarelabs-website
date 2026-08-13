"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* ─────────────────────────────────────────────────────────────────────────
   Fondo "materia oscura": un único plano a pantalla completa con un shader
   de fBm con domain warping (técnica de Iñigo Quílez). El warping es lo que
   convierte un ruido plano en filamentos que parecen fluir — de ahí la
   lectura de nebulosa en lugar de "textura de nubes".

   Un solo draw call: no hay geometría ni luces que actualizar por frame,
   solo tres uniforms.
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

  /* Simplex noise 2D (Ashima / Stefan Gustavson) — más barato y sin los
     artefactos en rejilla del value noise clásico. */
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

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    /* El offset irracional en cada octava evita que los máximos de las
       distintas frecuencias se apilen y generen bandas visibles. */
    for (int i = 0; i < OCTAVES; i++) {
      value += amp * snoise(p);
      p = p * 2.03 + vec2(7.31, 3.17);
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    float t = uTime * 0.042;

    /* El cursor curva el espacio antes de evaluar el ruido: la nebulosa se
       aparta de él en lugar de limitarse a iluminarse. La caída cuadrática
       mantiene el efecto local. */
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
    vec2 toM = p - m;
    float d = length(toM);
    float push = uPointer * 0.30 / (1.0 + d * d * 8.0);
    vec2 pw = p + normalize(toM + 1e-5) * push;

    /* Domain warping en dos pasadas: q desplaza el dominio, r desplaza el de
       q, y el fbm final se evalúa sobre ese dominio ya retorcido. */
    vec2 q = vec2(
      fbm(pw * 1.55 + vec2(0.0, t)),
      fbm(pw * 1.55 + vec2(5.2, 1.3 - t))
    );
    vec2 r = vec2(
      fbm(pw * 1.55 + 2.8 * q + vec2(1.7, 9.2) + t * 1.6),
      fbm(pw * 1.55 + 2.8 * q + vec2(8.3, 2.8) - t * 1.2)
    );
    float f = fbm(pw * 1.55 + 3.1 * r);

    float density = smoothstep(-0.55, 0.95, f);

    vec3 cVoid = vec3(0.016, 0.008, 0.035);  // casi negro, con tinte violeta
    vec3 cDeep = vec3(0.105, 0.043, 0.180);
    vec3 cMid  = vec3(0.322, 0.145, 0.404);  // #522566, morado de marca
    vec3 cHot  = vec3(0.678, 0.455, 0.765);  // #AD74C3
    vec3 cGlow = vec3(0.851, 0.722, 0.902);  // #D9B8E6

    vec3 col = mix(cVoid, cDeep, smoothstep(0.00, 0.45, density));
    col = mix(col, cMid, smoothstep(0.34, 0.78, density));
    col = mix(col, cHot, smoothstep(0.70, 0.98, pow(density, 1.5)));

    /* Filamentos: las crestas donde las dos componentes del warp coinciden.
       Elevarlo a 8 los deja finos como hilos en vez de manchas. */
    float filament = pow(1.0 - abs(r.x - r.y), 8.0) * density;
    col += cGlow * filament * 0.58;

    /* Halo que sigue al cursor — la energía que el push acaba de desplazar. */
    float halo = uPointer * exp(-d * d * 10.0);
    col += cHot  * halo * 0.20;
    col += cGlow * pow(halo, 3.0) * 0.16;

    /* Rolloff Reinhard sobre el canal más alto: los filamentos llegan a pasarse
       de 1.0 y, al recortar por canal, el azul satura antes que el rojo y el
       morado vira a magenta. Comprimir el extremo alto mantiene el tono y deja
       los oscuros intactos. */
    col = col / (1.0 + max(max(col.r, col.g), col.b) * 0.35);

    /* Viñeta ligeramente ovalada: enfoca la mirada en el centro del hero. */
    float vig = smoothstep(1.30, 0.20, length((vUv - 0.5) * vec2(1.0, 1.18)) * 1.65);
    col *= mix(0.30, 1.0, vig);

    /* Grano fino: rompe el banding de los degradados oscuros, que en pantallas
       de 8 bits se ve mucho más que en cualquier otro rango. */
    float grain = fract(sin(dot(vUv * uRes, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) * 0.030;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function Nebula({ reducedMotion }: { reducedMotion: boolean }) {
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
       120 Hz. */
    const k = 1 - Math.pow(0.0015, Math.min(delta, 0.05));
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
        defines={{ OCTAVES: "5" }}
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

  return (
    <Canvas
      /* El shader es de baja frecuencia: por encima de 1.5x el DPR solo se
         gastan píxeles sin ganar detalle visible. */
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      /* Sin movimiento no hay nada que reanimar: un solo frame y a dormir. */
      frameloop={reducedMotion ? "demand" : "always"}
      style={{ position: "absolute", inset: 0 }}
    >
      <Nebula reducedMotion={reducedMotion} />
    </Canvas>
  );
}
