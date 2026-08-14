"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* ─────────────────────────────────────────────────────────────────────────
   Fondo del hero — "la retícula que se ordena".

   La idea, y no el efecto, primero. El titular promete software construido
   alrededor del negocio, no un producto genérico. El fondo anterior era una
   nebulosa: difusa, cósmica, intercambiable. Este es lo contrario — un plano
   técnico que se comporta como un material:

     · en la periferia la retícula está torcida por un campo de ruido — el
       sistema heredado, el proceso manual, lo que el cliente tiene hoy;
     · hacia el centro la deformación se apaga y la retícula se resuelve en
       estructura ortogonal limpia;
     · y en el centro exacto el plano se ABRE: un desplazamiento radial separa
       las líneas alrededor del bloque de texto. El campo se construye
       literalmente en torno al contenido.

   La apertura no es solo un gesto: es también el mecanismo de contraste. Al
   estirar la retícula bajo el titular baja la densidad de línea justo donde
   hay tipografía. El movimiento estético y el movimiento de legibilidad son
   el mismo movimiento.

   Regla del mundo, y se cumple sin excepción abajo: LA LUZ REVELA ESTRUCTURA,
   NUNCA LA TAPA. El frente de onda, el cursor y los pulsos de nodo no pintan
   formas propias — multiplican la retícula que ya está ahí. Sobre el vacío no
   dejan casi rastro, y por eso el fondo se siente activo sin volverse ruido.
   ───────────────────────────────────────────────────────────────────────── */

/* Lado de celda objetivo, en píxeles CSS. Se convierte a escala de retícula en
   JS para que la celda mida lo mismo en un portátil y en un monitor 4K: si la
   escala fuera constante en unidades de mundo, la retícula sería microscópica
   en pantallas altas y de tres celdas en un móvil. */
const CELL_CSS = 38;

/* Duración del asentamiento inicial. El campo entra revuelto y se ordena. */
const INTRO_SECONDS = 1.8;

/* Pose congelada para prefers-reduced-motion. Elegida, no arbitraria: en t=3 el
   frente de onda está fuera de encuadre (fract(3/16)=0.1875 → posición -1.06,
   contra un eje que solo llega a ±0.5) y los paquetes quedan repartidos a
   media pista, así que la composición estática sigue teniendo vida. */
const FROZEN_TIME = 3.0;

/* El plano se emite directamente en clip space: el shader es independiente de
   la cámara y siempre cubre el viewport exacto. */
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
  uniform vec2  uRes;     // píxeles de dibujo — solo para el grano
  uniform float uGrid;    // celdas por unidad de mundo (1 = alto del viewport)
  uniform float uPx;      // dpr: mantiene el grosor de línea constante en px CSS
  uniform vec2  uMouse;   // cursor suavizado, 0..1, con Y hacia arriba
  uniform float uPointer; // 0 sin cursor sobre la página, 1 con cursor
  uniform float uIntro;   // 0..1, asentamiento inicial

  varying vec2 vUv;

  /* Simplex noise 2D (Ashima / Stefan Gustavson). A estas frecuencias tan bajas
     el value noise clásico dejaría ver su rejilla, y una rejilla de artefactos
     encima de una retícula intencionada sería exactamente el peor caso. */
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

  /* Dos octavas y no más. Aquí el tope no es solo por aliasing: el ruido es el
     campo que TUERCE la retícula, y si tiene detalle fino la tuerce a la escala
     de la celda — deja de leerse como un plano deformado y pasa a leerse como
     un plano roto. */
  float fbm(vec2 p) {
    float v = 0.5 * snoise(p);
    p = p * 2.03 + vec2(7.31, 3.17);
    return v + 0.25 * snoise(p);
  }

  /* Desplazamiento vectorial: dos muestras decorreladas del mismo campo. */
  vec2 fbm2(vec2 p) {
    return vec2(fbm(p), fbm(p + vec2(19.7, 5.3)));
  }

  /* hash12 de Dave Hoskins. Barato y sin patrones visibles en los enteros, que
     es donde viven los identificadores de celda, fila y columna. */
  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  /* Una cortina: distancia a una recta inclinada, curvada por ruido de muy baja
     frecuencia, con caída gaussiana. La gaussiana —y no un smoothstep— es lo
     que evita que se vea el borde de la cortina. */
  float veil(vec2 p, float angle, float offset, float width, float bend, float t) {
    float c = cos(angle);
    float s = sin(angle);
    vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    float curve = snoise(vec2(q.x * 0.55, t)) * bend;
    float d = q.y - offset - curve;
    return exp(-(d * d) / (width * width));
  }

  /* Cometa: cabeza dura y estela que se disuelve por detrás. Un único exp() no
     sirve — sería simétrico y parecería una cuenta, no algo que viaja. */
  float comet(float u) {
    return exp(min(u, 0.0) * 0.75) * exp(-max(u, 0.0) * 6.5);
  }

  /* Los paquetes recorren un tramo mucho más largo que el encuadre para que el
     salto del mod() ocurra siempre fuera de pantalla. 64 unidades de retícula
     cubren incluso un ultrawide 32:9 (|g.x| máximo ≈ 23). */
  const float TRACK = 64.0;

  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

    /* Centro de composición: el bloque de contenido, no el centro geométrico.
       Medido en el navegador — la unión de titular, párrafo y CTAs está
       centrada en v≈0.42. Estaba en 0.52, es decir centrada solo en el titular,
       y por eso el párrafo y los botones caían fuera del despeje: ahí es donde
       el contraste se hundía a 4.1:1. */
    vec2 c = (vec2(0.5, 0.42) - 0.5) * vec2(aspect, 1.0);
    vec2 toC = p - c;
    float rad = length(toC);

    /* Orden: 1 bajo el contenido, 0 en los bordes. Gobierna cuánto se tuerce la
       retícula y de qué color es. Es el parámetro del que cuelga la idea. */
    float order = 1.0 - smoothstep(0.16, 0.92, rad);

    float t = uTime;

    /* ── Coordenadas de la retícula ────────────────────────────────────────
       El paralaje y la deriva mueven el PLANO; la apertura y el orden se
       calculan sobre p, que no se mueve. Así la estructura se desliza por
       debajo mientras el claro permanece clavado al texto. */
    vec2 q = p;
    q -= (uMouse - 0.5) * uPointer * 0.045;
    q += vec2(t * 0.0045, t * -0.0032);

    /* Caos periférico → orden central, más una dosis extra que se disipa en el
       asentamiento inicial: el campo entra revuelto y se cuadra. */
    float chaos = mix(0.062, 0.004, order) + (1.0 - uIntro) * 0.095;
    q += fbm2(q * 1.25 + vec2(t * 0.012, -t * 0.009)) * chaos;

    /* Apertura radial. La forma r·exp(-r²/2σ²) vale 0 en el centro exacto (así
       la dirección normalizada nunca es singular), alcanza su máximo en r=σ y
       decae. Estira la retícula por dentro —menos líneas bajo la tipografía— y
       la comprime en un anillo por fuera, que es el borde del claro.

       Las amplitudes están elegidas por su derivada, no a ojo: la derivada de
       push vale A·e^0,5/σ en el centro y -2A·e^-1/σ en su mínimo, así que con
       A=0.075 y σ=0.42 la retícula se estira un 29% bajo el contenido y se
       comprime un 13% en el anillo. Por encima de ~45% de compresión empezaría
       a aliasear contra la rejilla de píxeles. */
    float rn = rad / 0.42;
    float push = 0.075 * rn * exp(0.5 - 0.5 * rn * rn);
    q += (toC / max(rad, 1e-4)) * push;

    vec2 g = q * uGrid;

    /* ── Líneas ───────────────────────────────────────────────────────────
       fract(g-0.5)-0.5 da la distancia a la línea entera más próxima; dividir
       por fwidth la convierte en píxeles, y de ahí sale un grosor constante en
       pantalla sea cual sea la deformación local. Multiplicado por el dpr para
       que el pelo mida lo mismo en CSS px en cualquier densidad. */
    vec2 gw = max(fwidth(g), vec2(1e-5));
    vec2 dl = abs(fract(g - 0.5) - 0.5) / gw;

    float lw = 0.95 * uPx;
    float hLine = 1.0 - smoothstep(0.0, lw, dl.y);
    float vLine = 1.0 - smoothstep(0.0, lw, dl.x);
    float minor = max(hLine, vLine);

    /* Retícula mayor cada 4 celdas: convención de plano técnico. Al ser un
       submúltiplo exacto cae SOBRE líneas menores en vez de batir con ellas —
       dos retículas de escalas no armónicas producirían muaré. */
    vec2 gM = g * 0.25;
    vec2 gwM = max(fwidth(gM), vec2(1e-5));
    vec2 dlM = abs(fract(gM - 0.5) - 0.5) / gwM;
    float major = 1.0 - smoothstep(0.0, 1.20 * uPx, min(dlM.x, dlM.y));

    /* ── Nodos ────────────────────────────────────────────────────────────
       Solo ~7% de las intersecciones están vivas, cada una con su fase. Si
       latieran todas sería una pantalla de aeropuerto; así es un sistema con
       unos pocos puntos despiertos. */
    vec2 id = floor(g + 0.5);
    float dn = length((g - id) / gw);
    float alive = step(0.930, hash21(id));
    float phase = hash21(id + vec2(37.1, 11.9)) * 6.2831853;
    float pulse = 0.32 + 0.68 * (0.5 + 0.5 * sin(t * 0.85 + phase));
    float nodes = alive * (1.0 - smoothstep(0.0, 2.4 * uPx, dn)) * pulse;

    /* ── Tráfico ──────────────────────────────────────────────────────────
       Paquetes que recorren las líneas. Van en coordenadas de retícula ya
       deformada, así que curvan con el plano en lugar de cruzarlo recto: es lo
       que los hace parecer contenidos en el sistema y no dibujados encima. */
    float rowId = floor(g.y + 0.5);
    float rs = hash21(vec2(rowId, 7.3));
    float rowOn = step(0.900, rs);
    float rDir = mix(1.0, -1.0, step(0.5, fract(rs * 13.0)));
    float rHead = mod(t * (1.7 + rs * 2.0) + rs * 211.0, TRACK) - TRACK * 0.5;
    float flowH = rowOn * (1.0 - smoothstep(0.0, 1.55 * uPx, dl.y))
                        * comet(g.x * rDir - rHead);

    /* Menos tráfico vertical: con la misma densidad en los dos ejes la lectura
       se vuelve una cuadrícula parpadeante sin dirección dominante. */
    float colId = floor(g.x + 0.5);
    float cs = hash21(vec2(colId, 19.1));
    float colOn = step(0.950, cs);
    float cDir = mix(1.0, -1.0, step(0.5, fract(cs * 17.0)));
    float cHead = mod(t * (1.3 + cs * 1.6) + cs * 307.0, TRACK) - TRACK * 0.5;
    float flowV = colOn * (1.0 - smoothstep(0.0, 1.55 * uPx, dl.x))
                        * comet(g.y * cDir - cHead);

    float flow = flowH + flowV * 0.75;

    /* ── Frente de onda ───────────────────────────────────────────────────
       Un solo evento periódico cada 16 s en lugar de movimiento continuo: es
       lo que deja que el fondo se lea como vivo sin volverse inquieto. El
       rango de -1.7 a 1.7 excede el del eje (±0.5), así que el salto del
       fract() ocurre con el frente fuera del encuadre. */
    float axis = dot(vUv - 0.5, normalize(vec2(0.82, -0.57)));
    float front = (axis - (fract(t / 16.0) * 3.4 - 1.7)) / 0.085;
    /* a*a y no pow(a,2.0): pow() con base negativa es indefinido en GLSL. */
    float crest = exp(-front * front);
    float halo = exp(-front * front * 0.18);
    /* Estela asimétrica para los nodos: se encienden cuando el frente llega y
       se apagan despacio por detrás. Con una gaussiana simétrica el frente solo
       "pasaba"; con la estela el sistema se despierta a su paso. El lado
       positivo es el que aún no ha sido barrido, y ahí cae rápido. */
    float wake = exp(min(front, 0.0) * 0.30) * (1.0 - smoothstep(0.0, 1.2, front));

    /* ── Foco del cursor ──────────────────────────────────────────────────
       No es una mancha de color: sube la ganancia de la retícula a su
       alrededor. Donde apuntas, el sistema se deja ver mejor. */
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
    float lamp = uPointer * exp(-dot(p - m, p - m) * 3.2);

    /* ── Claro central ────────────────────────────────────────────────────
       Segundo mecanismo de contraste, sobre el geométrico.

       El radio va en UV y elíptico, no en unidades de mundo y circular: el
       bloque de contenido es ancho y bajo en escritorio y estrecho y alto en
       móvil, y una elipse en UV sigue esa proporción sola. re=1 es su borde —
       las esquinas de la caja medida en el navegador caen entre 0.91 y 0.99.

       Dos máscaras y no una. La lección viene del shader anterior: el barrido
       necesitaba máscara propia y más ancha porque la luz concentrada hace más
       daño al contraste por unidad de brillo que la estructura en reposo. Aquí
       es lo mismo: la retícula quieta puede vivir bajo el texto al 16%, pero el
       frente de onda, los nodos encendidos y el tráfico no pasan del 5%. Con
       una sola máscara el peor caso —cresta sobre línea mayor bajo el titular—
       se iba a 2.08:1 contra el tramo #AD74C3 del acento. */
    float re = length((vUv - vec2(0.5, 0.42)) / vec2(0.42, 0.36));

    /* Disolución hacia el marco. Sin ella la retícula llegaba uniforme hasta
       el borde y se leía como papel milimetrado: cada zona del encuadre pesaba
       lo mismo y la composición no tenía dónde descansar. Multiplicada por la
       máscara —que crece hacia fuera— da un perfil en anillo: claro tranquilo
       en el centro, banda de estructura apiñada justo alrededor del contenido
       y disolución en las esquinas. Es la misma idea del titular dicha en
       composición: el sistema se agolpa en torno al negocio. */
    float outer = 1.0 - smoothstep(1.15, 2.05, re) * 0.75;
    float mStruct = mix(0.16, 1.0, smoothstep(0.60, 1.65, re)) * outer;
    float mEvent = mix(0.05, 1.0, smoothstep(0.70, 1.50, re))
                 * (1.0 - smoothstep(1.15, 2.05, re) * 0.50);

    /* Ganancia común de la estructura. Todo lo que ilumina entra por aquí, y
       por eso nada puede pintar una forma propia sobre el vacío. */
    float gain = 0.60 + (1.05 * halo + 1.55 * crest + 0.85 * lamp) * mEvent;

    /* ── Composición ──────────────────────────────────────────────────────
       Base: el mismo degradado diagonal de la vista ComingSoon
       (#3D1A4E → #2A0E3F → #1E0A2E). El parámetro va de 0 arriba-izquierda a 1
       abajo-derecha; vUv.y va invertida respecto al "to-br" de CSS. */
    float grad = clamp((vUv.x + (1.0 - vUv.y)) * 0.5, 0.0, 1.0);
    vec3 col = mix(vec3(0.239, 0.102, 0.306), vec3(0.165, 0.055, 0.247),
                   smoothstep(0.0, 0.55, grad));
    col = mix(col, vec3(0.118, 0.039, 0.180), smoothstep(0.45, 1.0, grad));

    /* Atmósfera: dos cortinas anchísimas y muy tenues. Sin ellas el campo es un
       plano técnico frío; con ellas el ciruela sigue siendo el material y la
       retícula lo que está grabado dentro. */
    float tv = t * 0.05;
    float veils = veil(p, -0.38, 0.30, 0.30, 0.16, tv) * 0.55
                + veil(p, 0.22, -0.28, 0.36, 0.12, tv * 0.79 + 11.0) * 0.40;
    veils *= 0.92 + 0.08 * sin(t * 0.16);
    col += vec3(0.678, 0.455, 0.765) * veils * mStruct * 0.10;

    /* Estructura. El color va de ciruela profundo en el caos a lavanda clara en
       el orden: la claridad del centro también es cromática, no solo
       geométrica. */
    vec3 cLine = mix(vec3(0.478, 0.227, 0.557), vec3(0.851, 0.722, 0.902), order);
    /* La retícula fina lleva la disolución una segunda vez: el detalle se
       pierde antes que la estructura al alejarse, que es como se comporta la
       profundidad real. */
    float lattice = minor * 0.26 * outer + major * 0.78;
    col += cLine * lattice * gain * mStruct * uIntro * 0.48;

    /* Nodos y tráfico en el extremo claro de la rampa: son los acentos, y
       tienen que separarse de la línea que los sostiene. Llevan las dos
       máscaras — bajo el texto quedan en 0.16·0.05, o sea apagados. */
    col += vec3(0.973, 0.929, 0.984) * nodes
           * (0.45 + 1.05 * wake + 0.70 * lamp) * mStruct * mEvent * uIntro * 0.30;
    col += vec3(0.851, 0.722, 0.902) * flow * mEvent * uIntro * 0.58;

    /* Resplandor mínimo del cursor para que también se note sobre el vacío,
       donde no hay estructura que encender. Enmascarado igual que el resto: el
       cursor pasa por encima del titular constantemente —va camino del CTA— y
       sin máscara subiría el fondo justo debajo de la tipografía. */
    col += vec3(0.478, 0.227, 0.557) * lamp * mEvent * 0.055;

    /* Viñeta: misma elipse y mismo color que la de ComingSoon, algo más suave
       que antes — el interés visual vive ahora en la periferia y una viñeta
       dura se comía justo lo que hay que ver. */
    float vd = length((vUv - vec2(0.5, 0.55)) / vec2(0.75, 0.65));
    col = mix(col, vec3(0.059, 0.016, 0.094), smoothstep(0.50, 1.10, vd) * 0.34);

    /* Grano: en el rango ciruela oscuro los degradados bandean bastante más que
       en el resto de la gama, y a 8 bits se ve. Amplitud por debajo de la del
       pelo de retícula más tenue, para no competir con él. */
    float grain = fract(sin(dot(vUv * uRes, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) * 0.020;

    /* Por construcción nada llega al techo, pero el clamp deja la garantía
       escrita en vez de depender de que nadie suba una amplitud. */
    gl_FragColor = vec4(clamp(col, 0.0, 0.98), 1.0);
  }
`;

function Lattice({ reducedMotion }: { reducedMotion: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { size, viewport, invalidate } = useThree();

  /* Objetivo del cursor y valor mostrado por separado: interpolar entre los dos
     es lo que da la inercia. Van en refs porque cambian cada frame y no deben
     provocar renders de React. */
  const target = useRef({ x: 0.5, y: 0.5, on: 0 });
  const current = useRef({ x: 0.5, y: 0.5, on: 0 });
  const intro = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: reducedMotion ? FROZEN_TIME : 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uGrid: { value: 12 },
      uPx: { value: 1 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uPointer: { value: 0 },
      uIntro: { value: reducedMotion ? 1 : 0 },
    }),
    [reducedMotion],
  );

  /* Se escribe a través de la ref del material y no sobre el objeto que
     devuelve useMemo: ese objeto se pasa como argumento a un hook y la regla
     react-hooks/immutability prohíbe mutarlo — con razón, porque React puede
     descartar y recalcular un valor memoizado cuando le convenga. La ref es
     la misma instancia de uniforms, así que el efecto es idéntico y la
     titularidad del dato queda donde corresponde. */
  useEffect(() => {
    const mat = material.current;
    if (!mat) return;
    mat.uniforms.uRes.value.set(
      size.width * viewport.dpr,
      size.height * viewport.dpr,
    );
    /* La escala se deriva del alto en px CSS, no del de dibujo: así la celda
       mide CELL_CSS en pantalla en cualquier densidad de píxel. */
    mat.uniforms.uGrid.value = Math.max(size.height, 1) / CELL_CSS;
    mat.uniforms.uPx.value = viewport.dpr;
    /* Necesario con frameloop="demand": sin esto un redimensionado no
       repintaría y la retícula quedaría con la escala anterior. */
    invalidate();
  }, [size, viewport.dpr, invalidate]);

  useEffect(() => {
    if (reducedMotion) return;

    /* En pantallas táctiles no hay cursor que seguir; escuchar solo puntero
       fino evita que un tap encienda el foco y luego lo deje congelado. */
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const onMove = (e: PointerEvent) => {
      target.current.x = e.clientX / window.innerWidth;
      /* Y invertida: el origen del cursor está arriba y el de la UV abajo. */
      target.current.y = 1 - e.clientY / window.innerHeight;
      target.current.on = 1;
    };
    const onLeave = () => {
      target.current.on = 0;
    };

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
    if (reducedMotion) return;

    const dt = Math.min(delta, 0.05);
    mat.uniforms.uTime.value += dt;

    /* Asentamiento inicial con easeOutCubic: el caos extra se va rápido al
       principio y afina al final, que es como se posa algo que tiene inercia. */
    if (intro.current < 1) {
      intro.current = Math.min(1, intro.current + dt / INTRO_SECONDS);
      const e = 1 - Math.pow(1 - intro.current, 3);
      mat.uniforms.uIntro.value = e;
    }

    /* Lerp normalizado por delta para que la inercia sea igual a 60 y a 120 Hz.
       La base 0.05 da una constante de tiempo de ~340 ms: el campo llega tarde
       al cursor a propósito, que es lo que lo mantiene calmado. */
    const k = 1 - Math.pow(0.05, dt);
    current.current.x += (target.current.x - current.current.x) * k;
    current.current.y += (target.current.y - current.current.y) * k;
    current.current.on += (target.current.on - current.current.on) * k * 0.5;

    mat.uniforms.uMouse.value.set(current.current.x, current.current.y);
    mat.uniforms.uPointer.value = current.current.on;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      {/* Sin glslVersion a propósito. El shader usa fwidth(), que en ESSL 1.00
          exige la directiva #extension GL_OES_standard_derivatives — y esa
          directiva tiene que ir antes de cualquier otro token, cosa imposible
          aquí porque three antepone su propio prefijo. Lo que lo hace
          funcionar es que ShaderMaterial (a diferencia de RawShaderMaterial)
          se compila SIEMPRE como "#version 300 es" con defines de
          compatibilidad para varying y gl_FragColor, y en ESSL 3.00 las
          derivadas son núcleo. Verificado compilando el shader servido contra
          el driver real con ese mismo prefijo: limpio; sin él, error en las
          dos líneas con fwidth. Cambiar esto a RawShaderMaterial o fijar
          GLSL1 deja la retícula sin dibujar. */}
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function LatticeBackground() {
  /* Este componente solo se carga con ssr:false, así que window existe ya en el
     primer render y frameloop puede decidirse antes de montar el canvas. */
  const [reducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const hostRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  /* El bucle de r3f reprograma requestAnimationFrame incondicionalmente
     mientras frameloop sea "always": no comprueba visibilidad. Sin esto, el
     shader seguiría pintando una pasada a pantalla completa por frame durante
     el resto de la página, donde el hero ni siquiera se ve, y también con la
     pestaña en segundo plano. */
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
        /* El pelo de retícula sí gana con densidad —a diferencia del shader de
           velos anterior, que era todo baja frecuencia—, pero por encima de 2x
           el coste crece con el cuadrado y la línea ya es sub-píxel. */
        dpr={[1, 2]}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
        }}
        /* "demand" y no "never": deja de consumir GPU pero permite repintar en
           un redimensionado, y el último frame sigue en pantalla. */
        frameloop={running ? "always" : "demand"}
        style={{ position: "absolute", inset: 0 }}
      >
        <Lattice reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
