"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* ─────────────────────────────────────────────────────────────────────────
   Fondo del hero — "el flujo que rodea".

   La idea antes que el efecto. El estudio vende procesos que no se detienen:
   automatización, integraciones, flujo de datos unificado. Y el titular promete
   software construido alrededor del negocio. Así que el fondo es exactamente
   eso: una corriente laminar que atraviesa el encuadre y se abre al encontrar
   el bloque de contenido, acelerando al pasar por sus costados.

   Lo que lo separa de un fondo decorativo es que no está dibujado, está
   RESUELTO. Es la solución clásica del flujo potencial alrededor de un
   cilindro, con función de corriente

       ψ = y · (1 − a²/r²)

   Las curvas que se ven son sus líneas de nivel, y de ahí salen tres cosas que
   no habría que fingir a mano:

     · el hueco central no está enmascarado — dentro del obstáculo ψ es
       constante, así que sencillamente no existe ninguna línea de nivel;
     · las líneas se aprietan junto al contenido porque el caudal entre dos
       líneas consecutivas se conserva y el paso es más estrecho. La compresión
       no es un ajuste estético, es continuidad;
     · la velocidad se calcula analíticamente —vale 1 en la corriente libre, 0
       en los dos puntos de estancamiento y 2 en los costados— y de ella cuelga
       el color. La dirección de arte la hace la física.

   Encima, tres capas de vida: ruido de muy baja frecuencia que ondula las
   líneas para que no parezcan una lámina de libro de texto, un vórtice a la
   deriva que rompe la simetría, y pulsos de luz que viajan aguas abajo.

   Regla del mundo, y no se rompe en ninguna línea de abajo: LA LUZ REVELA EL
   FLUJO, NUNCA LO TAPA. Los pulsos y el foco del cursor multiplican la línea
   que ya está ahí; sobre el vacío no dejan rastro.
   ───────────────────────────────────────────────────────────────────────── */

/* Duración del llenado inicial: la corriente entra por aguas arriba y recorre
   el encuadre, en lugar de aparecer de golpe. */
const INTRO_SECONDS = 2.1;

/* Pose congelada para prefers-reduced-motion. Elegida, no arbitraria: en t=5
   hay varios pulsos a media pista, así que la composición estática conserva
   los acentos en vez de quedarse en líneas desnudas. */
const FROZEN_TIME = 5.0;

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
  uniform vec2  uRes;     // píxeles de dibujo — para el grano y el aspecto
  uniform float uPx;      // dpr: mantiene el grosor de línea constante en px CSS
  uniform vec2  uMouse;   // cursor suavizado, 0..1, con Y hacia arriba
  uniform float uPointer; // 0 sin cursor sobre la página, 1 con cursor
  uniform float uIntro;   // 0..1, llenado inicial

  varying vec2 vUv;

  /* Centro del bloque de contenido, medido en el navegador: la unión de
     titular, párrafo y CTAs está centrada en v≈0.42 tanto en escritorio como
     en móvil. */
  const vec2 CEN = vec2(0.5, 0.42);

  /* Líneas de corriente por unidad de ψ. Va en unidades de ψ y no en píxeles a
     propósito: así el NÚMERO de líneas es el mismo en cualquier pantalla y la
     composición no cambia entre un portátil y un monitor grande. */
  const float KLINES = 6.5;

  /* Dirección de la corriente en reposo. 0.95 rad ≈ 54°: con la corriente casi
     horizontal los dos puntos de estancamiento —donde el flujo se detiene y las
     líneas se separan— caían justo a media izquierda y media derecha y dejaban
     dos huecos muertos en mitad del encuadre. En diagonal caen en las esquinas,
     que es donde un hueco se lee como aire. */
  const float ANG0 = 0.95;

  /* Longitud de la pista de los pulsos. El rango visible de f.x ronda ±2.2, así
     que con 7 el reinicio del mod() cae siempre fuera de encuadre. */
  const float TRACK = 7.0;

  /* Simplex noise 2D (Ashima / Stefan Gustavson). Aquí el ruido no se ve: se
     suma a ψ, así que lo que se percibe es cómo ondula la línea. Un value noise
     dejaría ver su rejilla en forma de ondulaciones alineadas. */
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

  /* Dos octavas. La tercera introduce detalle a la escala de la separación
     entre líneas: deja de leerse como una corriente que ondula y pasa a leerse
     como una corriente rota. */
  float fbm(vec2 p) {
    float v = 0.55 * snoise(p);
    p = p * 2.07 + vec2(4.71, 8.13);
    return v + 0.25 * snoise(p);
  }

  /* hash11 de Dave Hoskins: identifica cada línea de corriente por su índice. */
  float hash11(float x) {
    x = fract(x * 0.1031);
    x *= x + 33.33;
    x *= x + x;
    return fract(x);
  }

  /* Cometa: cabeza dura y estela que se disuelve aguas arriba. Un solo exp()
     sería simétrico y parecería una cuenta ensartada, no algo que viaja. */
  float comet(float u) {
    return exp(min(u, 0.0) * 1.9) * exp(-max(u, 0.0) * 14.0);
  }

  void main() {
    float t = uTime;
    float aspect = uRes.x / max(uRes.y, 1.0);

    /* Radios del obstáculo y de la máscara de protección, interpolados con el
       aspecto. No es un truco responsive: es que el bloque de contenido cambia
       de forma. Medido en el navegador — en escritorio 1265×800 ocupa el 54%
       del ancho y el 50% del alto; en móvil 390×844 el párrafo se estira al 88%
       del ancho y la columna entera al 57% del alto. Con radios fijos las
       líneas cruzaban por encima de los extremos del párrafo en móvil. */
    float k = smoothstep(0.62, 1.35, aspect);   // 0 móvil, 1 escritorio
    vec2 OBS = mix(vec2(0.44, 0.34), vec2(0.30, 0.25), k);
    vec2 MSK = mix(vec2(0.56, 0.45), vec2(0.42, 0.36), k);

    /* ── El campo ─────────────────────────────────────────────────────────
       Espacio del obstáculo: la elipse del contenido es aquí el círculo
       unidad, así que basta la solución del cilindro y no hace falta ninguna
       transformación conforme. */
    vec2 n = (vUv - CEN) / OBS;

    /* La dirección de la corriente deriva muy despacio, y el cursor la inclina
       un poco más. No es paralaje de posición: mover el ratón NO desplaza el
       obstáculo, que tiene que seguir clavado al texto — lo que se mueve es la
       corriente que lo rodea. */
    float ang = ANG0 + 0.055 * sin(t * 0.031)
              + (uMouse.x - 0.5) * uPointer * 0.10;
    float ca = cos(ang), sa = sin(ang);
    vec2 f = vec2(n.x * ca + n.y * sa, -n.x * sa + n.y * ca);

    /* r² acotado a 1: dentro del obstáculo ψ queda constante y por tanto no hay
       ninguna línea de nivel. El hueco central no está pintado ni enmascarado
       — sencillamente ahí no existe flujo. */
    float rr = length(f);
    float inv = 1.0 / max(dot(f, f), 1.0);

    float psi = f.y * (1.0 - inv);

    /* Vórtice a la deriva MÁS SU IMAGEN especular respecto del círculo unidad.
       El par sale del teorema del círculo de Milne-Thomson y no es pedantería:
       un vórtice suelto deja de cumplir la condición de contorno y el obstáculo
       deja de ser una línea de corriente, con lo que las curvas empiezan a
       cortar el hueco. Con la imagen, el hueco sigue siendo exacto.

       El vórtice vive en el bolsillo de abajo a la izquierda, que es donde la
       solución simétrica dejaba un vacío. Radio mínimo acotado: sin él la
       densidad de líneas explota en su centro. */
    vec2 vp = vec2(-1.25 + 0.30 * sin(t * 0.017),
                   -1.15 + 0.34 * cos(t * 0.013));
    vec2 vi = vp / dot(vp, vp);
    psi += 0.10 * (log(max(length(f - vp), 0.30))
                 - log(max(length(f - vi), 0.30)));

    /* Ondulación orgánica, apagada junto al obstáculo: ahí el campo es
       exactamente la solución analítica y la línea que lo envuelve sale limpia,
       mientras que lejos la corriente respira. La amplitud está en unidades de
       ψ — 0.16 con KLINES=6.5 es una separación entre líneas, suficiente para
       que ondule sin que lleguen a cruzarse. */
    psi += 0.16 * smoothstep(1.0, 2.1, rr)
         * fbm(f * 0.85 + vec2(t * 0.021, -t * 0.015));

    /* El eje vertical del cursor desliza todo el haz de líneas a la vez. */
    psi += (uMouse.y - 0.5) * uPointer * 0.05;

    /* Velocidad analítica del campo: v = (∂ψ/∂y, −∂ψ/∂x) de la solución del
       cilindro. Vale 1 lejos, 0 en los puntos de estancamiento y 2 en los
       costados del obstáculo. */
    vec2 vel = vec2(1.0 - inv + 2.0 * f.y * f.y * inv * inv,
                   -2.0 * f.x * f.y * inv * inv);
    float speed = length(vel);

    /* ── Líneas de corriente ──────────────────────────────────────────────
       Líneas de nivel de ψ. fract da la distancia al nivel más próximo y
       fwidth la convierte en píxeles, de donde sale un grosor constante en
       pantalla por muy deformado que esté el campo localmente. */
    float s = psi * KLINES;
    float ds = max(fwidth(s), 1e-5);
    float dline = abs(fract(s - 0.5) - 0.5) / ds;
    float line = 1.0 - smoothstep(0.0, 0.95 * uPx, dline);

    /* Donde el flujo acelera las líneas se juntan; si llegan a menos de dos
       píxeles hay muaré. Se desvanecen antes de llegar ahí. El umbral va en
       píxeles de dibujo y NO se escala con el dpr a propósito: a más densidad
       de píxel sí caben líneas más juntas. */
    line *= 1.0 - smoothstep(0.38, 0.95, ds);

    /* Familia fina intercalada: las mismas líneas de nivel subdivididas por
       tres. Al ser un submúltiplo exacto cae sobre las principales en vez de
       batir con ellas, y aporta la textura sedosa entre línea y línea. */
    float sf = s * 3.0, dsf = ds * 3.0;
    float dfine = abs(fract(sf - 0.5) - 0.5) / dsf;
    float fine = 1.0 - smoothstep(0.0, 0.80 * uPx, dfine);
    fine *= 1.0 - smoothstep(0.30, 0.80, dsf);

    /* Borde del obstáculo: la línea de corriente que lo envuelve existe, pero
       se apaga antes de tocarlo para que el hueco no se lea como una elipse
       dibujada, sino como algo que el flujo rodea. */
    float hole = smoothstep(0.99, 1.18, rr);

    /* ── Pulsos ───────────────────────────────────────────────────────────
       Viajan por las líneas, todos aguas abajo: es una corriente, no un tráfico
       de doble sentido. El parámetro de avance es f.x —la coordenada de la
       corriente sin perturbar— y no el potencial φ: con φ el pulso se frenaría
       justo donde el flujo va más rápido, que es lo contrario de lo que tiene
       que leerse.

       Núcleo sobre la línea más halo perpendicular. Sin el halo el pulso se lee
       como un tramo más grueso de línea, no como luz viajando por ella. */
    float seed = hash11(floor(s + 0.5));
    float on = step(0.60, seed);
    float head = mod(t * (0.40 + seed * 0.34) + seed * 53.0, TRACK) - TRACK * 0.5;
    float cm = on * comet(f.x - head);
    float pulse = cm * (1.0 - smoothstep(0.0, 1.6 * uPx, dline))
                + cm * (1.0 - smoothstep(0.0, 5.0 * uPx, dline)) * 0.28;

    /* Foco del cursor: no es una mancha de color, sube la ganancia de la línea
       a su alrededor. Donde apuntas, la corriente se deja ver mejor. */
    vec2 m = (uMouse - CEN) / OBS;
    float lamp = uPointer * exp(-dot(n - m, n - m) * 0.55);

    /* Respiración del conjunto: 34 s de periodo, por debajo del umbral en que
       el ojo detecta el ciclo pero ya perceptible como algo vivo. */
    float breathe = 0.93 + 0.07 * sin(t * 0.185);

    /* Llenado inicial: la corriente entra por aguas arriba y recorre el
       encuadre. Es la entrada más honesta que admite este campo — el flujo
       llega, no aparece. */
    float ip = mix(-2.9, 3.3, uIntro);
    float fill = 1.0 - smoothstep(ip, ip + 1.1, f.x);

    /* ── Protección del texto ─────────────────────────────────────────────
       El hueco del obstáculo ya despeja titular y párrafo, pero los CTAs
       asoman por debajo y en pantallas anchas los extremos del titular quedan
       fuera. Dos máscaras con la misma elipse y distinto rigor: la línea en
       reposo puede vivir bajo el texto al 11%, los pulsos y el foco no pasan
       del 3,5%. La luz concentrada hace más daño al contraste por unidad de
       brillo que la línea quieta — medido, no estimado. */
    float re = length((vUv - CEN) / MSK);

    /* Disolución hacia el marco: sin ella el haz llega uniforme hasta el borde
       y se lee como papel pintado. Multiplicada por la máscara —que crece hacia
       fuera— deja el peso justo alrededor del contenido. */
    float outer = 1.0 - smoothstep(1.15, 2.05, re) * 0.62;
    float mStruct = mix(0.11, 1.0, smoothstep(0.55, 1.55, re)) * outer;
    float mEvent = mix(0.035, 1.0, smoothstep(0.70, 1.50, re))
                 * (1.0 - smoothstep(1.15, 2.05, re) * 0.45);

    /* ── Composición ──────────────────────────────────────────────────────
       Base: el mismo degradado diagonal de la vista ComingSoon
       (#3D1A4E → #2A0E3F → #1E0A2E). El parámetro va de 0 arriba-izquierda a 1
       abajo-derecha; vUv.y va invertida respecto al "to-br" de CSS. */
    float grad = clamp((vUv.x + (1.0 - vUv.y)) * 0.5, 0.0, 1.0);
    vec3 col = mix(vec3(0.239, 0.102, 0.306), vec3(0.165, 0.055, 0.247),
                   smoothstep(0.0, 0.55, grad));
    col = mix(col, vec3(0.118, 0.039, 0.180), smoothstep(0.45, 1.0, grad));

    /* Resplandor donde el paso se estrecha. No es un halo decorativo puesto
       alrededor del texto: sale del mismo término de velocidad que colorea las
       líneas, así que enciende exactamente los dos costados del obstáculo y
       nada más. Enmarca el contenido sin dibujar ningún marco. */
    col += vec3(0.478, 0.227, 0.557)
         * smoothstep(1.20, 2.00, speed) * hole * mStruct * 0.13;

    /* Las líneas van de ciruela profundo en la corriente libre a lavanda clara
       donde el flujo se acelera. */
    vec3 cLine = mix(vec3(0.443, 0.204, 0.522), vec3(0.851, 0.722, 0.902),
                     smoothstep(0.95, 1.95, speed));
    col += cLine * (line + fine * 0.30) * hole * mStruct * fill * breathe
         * (1.0 + 0.55 * lamp * mEvent) * 0.42;

    /* Pulsos en el extremo claro de la rampa: son los acentos y tienen que
       separarse de la línea que los sostiene. */
    col += vec3(0.973, 0.929, 0.984) * pulse * hole * mEvent * fill * 0.46;

    /* Rastro mínimo del cursor para que también se note sobre el vacío, donde
       no hay línea que encender. */
    col += vec3(0.478, 0.227, 0.557) * lamp * mEvent * 0.05;

    /* Viñeta: misma elipse y mismo color que la de ComingSoon, algo suavizada
       porque aquí el interés visual vive cerca del borde. */
    float vd = length((vUv - vec2(0.5, 0.55)) / vec2(0.75, 0.65));
    col = mix(col, vec3(0.059, 0.016, 0.094), smoothstep(0.50, 1.10, vd) * 0.34);

    /* Grano: en el rango ciruela oscuro los degradados bandean bastante más
       que en el resto de la gama, y a 8 bits se ve. */
    float grain = fract(sin(dot(vUv * uRes, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) * 0.020;

    /* Por construcción nada llega al techo, pero el clamp deja la garantía
       escrita en vez de depender de que nadie suba una amplitud. */
    gl_FragColor = vec4(clamp(col, 0.0, 0.98), 1.0);
  }
`;

function FlowField({ reducedMotion }: { reducedMotion: boolean }) {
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
     descartar y recalcular un valor memoizado cuando le convenga. La ref es la
     misma instancia de uniforms, así que el efecto es idéntico. */
  useEffect(() => {
    const mat = material.current;
    if (!mat) return;
    mat.uniforms.uRes.value.set(
      size.width * viewport.dpr,
      size.height * viewport.dpr,
    );
    mat.uniforms.uPx.value = viewport.dpr;
    /* Necesario con frameloop="demand": sin esto un redimensionado no
       repintaría y el campo quedaría con el aspecto anterior — y aquí el
       aspecto decide el tamaño del obstáculo, no solo el encuadre. */
    invalidate();
  }, [size, viewport.dpr, invalidate]);

  useEffect(() => {
    if (reducedMotion) return;

    /* En pantallas táctiles no hay cursor que seguir; escuchar solo puntero
       fino evita que un tap incline la corriente y luego la deje torcida. */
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
    if (!mat || reducedMotion) return;

    const dt = Math.min(delta, 0.05);
    mat.uniforms.uTime.value += dt;

    /* Llenado inicial con easeInOutSine: el frente entra rápido, cruza el
       centro a velocidad constante y frena al salir. Con una rampa lineal el
       corte se notaba al arrancar y al terminar. */
    if (intro.current < 1) {
      intro.current = Math.min(1, intro.current + dt / INTRO_SECONDS);
      mat.uniforms.uIntro.value = 0.5 - 0.5 * Math.cos(Math.PI * intro.current);
    }

    /* Lerp normalizado por delta para que la inercia sea igual a 60 y a 120 Hz.
       La base 0.05 da una constante de tiempo de ~340 ms: la corriente llega
       tarde al cursor a propósito, que es lo que la mantiene calmada. */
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
          aquí porque three antepone su propio prefijo. Lo que lo hace funcionar
          es que ShaderMaterial (a diferencia de RawShaderMaterial) se compila
          SIEMPRE como "#version 300 es" con defines de compatibilidad para
          varying y gl_FragColor, y en ESSL 3.00 las derivadas son núcleo.
          Verificado compilando el shader servido contra el driver real con ese
          mismo prefijo. Cambiar esto a RawShaderMaterial o fijar GLSL1 deja el
          campo sin ninguna línea. */}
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

export default function FlowFieldBackground() {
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
        /* La línea de corriente es un pelo sub-píxel: es de lo poco que gana de
           verdad con densidad. Por encima de 2x el coste crece con el cuadrado
           y ya no queda nada más que resolver. */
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
        <FlowField reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
