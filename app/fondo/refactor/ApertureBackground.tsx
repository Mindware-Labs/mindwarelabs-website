"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* ─────────────────────────────────────────────────────────────────────────
   Fondo del hero — "el haz enfocado".

   LA IDEA ANTES QUE EL EFECTO, y esta vez la idea es de ÓPTICA, no de dibujo.

   Los cuatro fondos anteriores de esta casa —velos, retícula, corriente,
   teselación— comparten una premisa que aquí se rompe a propósito: los cuatro
   son una SUPERFICIE. Un plano tratado, visto de frente, con todo a la misma
   distancia y por tanto todo igual de nítido. Este no es una superficie: es un
   ESPACIO. Hay seis planos a distintas profundidades, y lo que decide cómo se
   ve cada uno no es su color sino DÓNDE ESTÁ EL FOCO.

   Qué se ve: un haz de fibras de luz que cruza el encuadre en profundidad. Las
   fibras del fondo son finas, apretadas y frías; las de delante son anchas,
   lentas y —salvo que el foco caiga sobre ellas— quedan deshechas en un velo
   suave. Por dentro viajan pulsos. Un pulso enfocado es una cuenta de luz
   nítida; el mismo pulso fuera de foco es un orbe grande y tenue. Eso último
   no es un adorno: es literalmente cómo se comporta un punto luminoso ante un
   objetivo abierto, y es la firma visual que ningún fondo hecho de trazos
   puede fingir.

   Por qué dice algo de la casa y no es solo bonito:

     · cada fibra es un sistema, y el haz es la infraestructura del cliente:
       muchas líneas independientes que viajan juntas y llevan señal;
     · el haz SE ABRE al llegar al bloque de texto y vuelve a cerrarse detrás.
       El contenido no está tapado por una máscara: el haz le hace sitio;
     · y el foco sigue al puntero. Al bajar el cursor entra el primer plano, al
       subirlo entra el fondo — la profundidad de campo se comporta como en un
       objetivo real porque se calcula como en un objetivo real (§ APERTURE).

   REGLA DEL MUNDO, y no se rompe en ninguna línea de abajo: TODO LO QUE SE VE
   ES LUZ QUE ATRAVIESA EL AIRE. La luz se SUMA sobre el degradado de la marca,
   nunca lo sustituye ni pinta color propio; y toda la energía se conserva al
   desenfocar, así que desenfocar SIEMPRE atenúa. De ahí que el fondo pueda ser
   espectacular sin subir ni un punto la luminancia media bajo el titular.
   ───────────────────────────────────────────────────────────────────────── */

/* El foco entra desde el infinito de desenfoque y CUAJA. El hero arranca como
   un velo ciruela sin estructura y la resuelve — el mismo gesto que hace el
   titular al subir, contado con una lente. */
const INTRO_SECONDS = 2.6;

/* Pose congelada para prefers-reduced-motion. Elegida, no arbitraria: a 9.1 s
   el foco está POSADO en el cuarto plano (índice 3.00 del vaivén en reposo),
   que es la única familia de instantes en que la composición estática conserva
   las tres lecturas a la vez —fibra nítida, velo de primer plano y una cuenta
   de luz en cuadro— en vez de quedarse en un plano liso. */
const FROZEN_TIME = 9.1;

/* ── El espacio ───────────────────────────────────────────────────────────
   Seis planos repartidos GEOMÉTRICAMENTE entre Z_NEAR y Z_FAR. Geométrico y no
   lineal porque en perspectiva lo que se percibe es el cociente de distancias:
   en progresión geométrica el salto aparente entre dos planos vecinos es el
   mismo en todo el rango y ninguno se queda pegado a otro.

   Seis y no más: por debajo de cinco el espacio se lee como un decorado de
   bambalinas; por encima de siete el coste sube sin que aparezca ninguna
   lectura nueva, porque los planos lejanos ya caen en la misma campana de
   desenfoque. Viven en TypeScript y se inyectan en el shader — el foco se
   calcula en JS y los dos tienen que hablar del mismo espacio. */
const LAYERS = 6;
const Z_NEAR = 0.42;
const Z_FAR = 2.3;

/* ── El foco descansa en los planos ───────────────────────────────────────
   El foco no se mueve en distancia sino en ÍNDICE DE PLANO, y el recorrido
   entre dos índices pasa por smootherstep: derivada nula en los dos extremos,
   o sea que el objetivo SE POSA en cada plano, lo sostiene un rato y cruza
   deprisa el tramo intermedio. Es cómo trabaja un foquista: se para en los
   sujetos, no en el aire que hay entre ellos, y esa cadencia —quieto, viaje,
   quieto— es lo que hace que el fondo se lea como algo OPERADO y no como un
   barrido automático.

   Y es lo único que hace, que conviene decirlo porque nació creyendo que hacía
   más. Cuando los seis planos eran frontales, con el foco en el hueco no había
   NINGUNA fibra nítida y este posarse era lo que rescataba el sujeto. Al
   inclinar los planos (§ La cámara) eso dejó de ser cierto: un plano inclinado
   cubre un rango de profundidades, así que siempre cruza el plano de enfoque
   por alguna parte. Medido sobre el shader actual, fracción del cuadro con un
   plano nítido: posado 44 / 64 / 34%, en el hueco 52 / 78 / 52%. O sea que en
   el hueco hay MÁS nitidez, no menos — justo lo contrario de lo que decía aquí
   antes. Se queda por la cadencia, no por el rescate. */
const FOCUS_CYCLE = 46;
const FOCUS_TAU = 0.09;

function planeZ(index: number) {
  const i = Math.floor(index);
  const f = index - i;
  const e = f * f * f * (f * (f * 6 - 15) + 10);
  const a = (i + e) / (LAYERS - 1);
  return Z_NEAR * Math.pow(Z_FAR / Z_NEAR, Math.min(Math.max(a, 0), 1));
}

/* Barrido en reposo: vaivén triangular por los seis planos. Es lo único que ve
   una pantalla táctil, y basta — los planos se van resolviendo por turnos. */
function idleIndex(t: number) {
  const tri = Math.abs(2 * ((t / FOCUS_CYCLE) % 1) - 1);
  return (LAYERS - 1) * tri;
}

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
  uniform float uPx;      // dpr: mantiene los grosores constantes en px CSS
  uniform float uIntro;   // 0..1, entrada del foco
  uniform float uFocus;   // plano de enfoque, en unidades de profundidad

  varying vec2 vUv;

  /* Centro del bloque de contenido, medido en el navegador: la unión de
     titular, párrafo y CTAs está centrada en v≈0.42 tanto en escritorio como
     en móvil. Es el origen de todo el campo: el haz se organiza en torno a
     este punto, no al centro geométrico del viewport. */
  const vec2 CEN = vec2(0.5, 0.42);

  /* Los seis planos del espacio. Los valores los pone TypeScript (§ LAYERS):
     el foco se calcula allí y aquí se dibuja, así que no puede haber dos
     definiciones del mismo espacio. */
  #define LAYERS ${LAYERS}
  const float Z_NEAR = ${Z_NEAR.toFixed(4)};
  const float Z_FAR  = ${Z_FAR.toFixed(4)};

  /* Geometría del haz, en unidades de MUNDO (una unidad = altura del viewport
     a la distancia z=1). Todo lo que describe la fibra vive en mundo y se
     proyecta después: es lo que hace que el plano cercano salga ancho y lento
     y el lejano fino y apretado sin tener que ajustar nada a mano. */
  const float SP_W    = 0.200;   // paso entre fibras
  const float CORE_W  = 0.0060;  // radio del núcleo de la fibra
  const float JIT     = 0.62;    // desorden del paso, en fracción de paso
  const float WAVE_A  = 0.070;   // amplitud de la ondulación del PLANO
  const float WAVE_F  = 1.35;    // frecuencia de la ondulación del plano
  const float STR_A   = 0.070;   // ondulación PROPIA de cada fibra
  const float STR_F   = 1.40;
  const float SPAN_W  = 4.00;    // recorrido de un pulso antes de reiniciar
  const float PULSE_W = 0.045;   // longitud del pulso
  const float DRIFT_W = 0.0135;  // deriva transversal del haz, por segundo

  /* Ocupación: qué fracción de las ranuras del plano lleva fibra. No es un
     ajuste de densidad, es LO QUE SEPARA UN ESPACIO DE UNA TELA. Con todas las
     ranuras ocupadas los seis planos se superponen en una trama continua y el
     resultado es un tejido peinado — se ve, es lo que salió a la primera. El
     primer plano se queda en poco más de un tercio: delante de la cámara pasan
     dos o tres fibras sueltas y muy grandes, y a través de ellas se ve el
     fondo, que es exactamente cómo se comporta un plano corto real. */
  const float OCC_NEAR = 0.55;
  const float OCC_FAR  = 1.00;

  /* Radio del haz, en unidades de MUNDO: el haz tiene sección finita, y por
     eso se lee como un haz y no como un fondo de pantalla. */
  const float BEAM_R = 0.62;

  /* Radio mínimo del núcleo en píxeles CSS. Sin él, el plano más lejano se
     dibuja por debajo del píxel y hierve al moverse: el remedio contra el
     aliasing de una línea fina no es más resolución, es no dejar que la línea
     sea más estrecha que la muestra. */
  const float MIN_PX = 1.15;

  /* ── El objetivo ────────────────────────────────────────────────────────
     El desenfoque no es "más lejos, más borroso". En un objetivo real el
     diámetro del círculo de confusión es proporcional a la DISPARIDAD,

         CoC ∝ |1/z − 1/z_foco|

     y esa fórmula tiene una consecuencia que se ve y que ninguna rampa lineal
     reproduce: enfocado el fondo, el primer plano se deshace muchísimo más de
     lo que se deshace el fondo cuando se enfoca el primer plano. La asimetría
     entre delante y detrás es la mitad del carácter de una lente, así que se
     calcula, no se imita. */
  const float APERTURE = 0.0320;
  const float BLUR_MIN = 0.0016;

  /* Tope del desenfoque, en pasos de fibra. Pasado el 95% del paso el cuerpo
     del plano ya es velo puro y abrir más no cambia nada de él (§ velo); lo que
     este tope sigue gobernando es todo lo que se mide con la anchura: el tamaño
     del orbe en que se convierte un pulso, el apagado del núcleo incandescente
     y la fuerza del fleco cromático. Sin tope, el plano más cercano con el foco
     al fondo abría el orbe hasta media pantalla. */
  const float BLUR_CAP = 1.20;

  /* Desenfoque extra de la entrada: el hero empieza completamente fuera de
     foco y el objetivo cierra sobre el haz. */
  const float INTRO_BLUR = 0.075;

  /* Extinción atmosférica: la luz que llega del fondo ha cruzado más aire.
     Es lo que separa "capas superpuestas" de "profundidad". */
  const float FOG = 0.36;

  /* Apertura del haz alrededor del contenido. La cámara está QUIETA: hubo un
     paralaje que la trasladaba con el puntero y se quitó a petición — el fondo
     no se desplaza al mover el ratón. Lo único que el cursor sigue gobernando
     es el plano de enfoque, y eso no mueve nada de sitio: cambia qué está
     nítido. De ahí que el shader ya no reciba ni la posición del cursor ni si
     lo hay — le basta con uFocus. */
  const float OPEN = 0.26;

  /* Dirección del haz, distancia focal e inclinación de los planos respecto a
     la cámara. Los escorzos crecen con la profundidad —el plano del fondo se
     escora más que el de delante, y por eso el haz parece cerrarse al alejarse—
     pero ninguno llega a 0.5: el horizonte de estos planos cae en x≈2.3, casi
     tres anchos de encuadre fuera, así que hay fuga sin punto de fuga. */
  const float ANG = -0.20;
  const float FOCAL = 1.25;
  const float TILT_A = -0.30;
  const float TILT_B = -0.46;

  /* Ganancias finales: cuerpo de la fibra, cuenta de luz y núcleo
     incandescente. Son las tres únicas perillas de brillo del fondo, y las tres
     están topadas por el banco de contraste, no elegidas a ojo — con el peor
     píxel que llegan a poner bajo el titular, el ciruela de marca de las líneas
     de acento se queda en 3.75:1 sobre el 3:1 que pide texto grande. */
  const float BODY_GAIN = 0.420;
  const float BEAD_GAIN = 1.350;
  const float HOT_GAIN = 0.700;

  /* hash31 de Dave Hoskins. Determinista: el haz es idéntico en cada carga y
     no depende de ninguna textura. */
  vec3 hash31(float p) {
    vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xxy + p3.yzz) * p3.zyx);
  }

  void main() {
    float t = uTime;
    float aspect = uRes.x / max(uRes.y, 1.0);

    /* Semiejes del bloque de contenido y de la máscara que lo protege,
       interpolados con el aspecto. No es un truco responsive: es que el bloque
       cambia de forma. Medido en el navegador — en escritorio 1265×800 ocupa
       el 54% del ancho y el 50% del alto; en móvil 390×844 el párrafo se
       estira al 88% del ancho y la columna entera al 57% del alto. */
    float k = smoothstep(0.62, 1.35, aspect);
    vec2 OBS = mix(vec2(0.44, 0.34), vec2(0.30, 0.25), k);
    vec2 MSK = mix(vec2(0.56, 0.45), vec2(0.42, 0.36), k);

    /* Espacio isótropo: una fibra tiene que salir igual de gruesa mire hacia
       donde mire, así que la x se corrige por aspecto. Unidad = alto. */
    vec2 p = (vUv - CEN) * vec2(aspect, 1.0);

    float re = length((vUv - CEN) / OBS);
    float rk = length((vUv - CEN) / MSK);

    /* ── El haz se abre ───────────────────────────────────────────────────
       Dilatación radial del DOMINIO centrada en el contenido: la misma fibra
       cubre más pantalla al pasar por delante del titular, así que el haz se
       separa allí y se vuelve a cerrar detrás. Al ser deformación del dominio
       —y no un desplazamiento de fibras una a una— no puede romper el patrón:
       ninguna fibra se corta, se cruza ni desaparece.

       Y hace dos cosas con un solo gesto, que es la razón de que esté aquí y
       no una máscara más: separa las fibras justo donde hay tipografía, de
       modo que baja la densidad de luz sobre el texto por geometría antes de
       que ninguna máscara tenga que intervenir. */
    p /= 1.0 + OPEN * exp(-re * re * 0.85);

    /* ── La cámara ────────────────────────────────────────────────────────
       A partir de aquí esto deja de ser un dibujo en 2D. Cada píxel lanza un
       RAYO y los planos se cortan con él, así que la perspectiva no está
       imitada: está resuelta. Es lo que separa este fondo de sus cuatro
       antecesores, y no es un capricho técnico — es lo único que produce las
       dos cosas que hacen que se lea como un espacio (y las dos son estáticas:
       no dependen de que nadie mueva el ratón):

         · las fibras se ESCORZAN. Al estar los planos inclinados respecto a la
           cámara, una misma fibra se aprieta y se afina según se aleja, y el
           haz converge hacia un punto de fuga que cae fuera del encuadre;
         · la profundidad varía A LO LARGO de cada fibra, así que una fibra
           entra en foco al cruzar el plano de enfoque y se deshace hacia sus
           dos extremos. Ese gradiente de nitidez DENTRO de un mismo trazo es
           la firma de un objetivo abierto sobre un sujeto en fuga, y es
           exactamente lo que ninguna capa frontal puede fingir. */
    vec3 rd = vec3(p.x, p.y, FOCAL);

    /* Dirección de la fibra en el mundo. Se proyecta dentro de cada plano, así
       que el haz mantiene su eje aunque los planos estén inclinados. */
    vec3 g = vec3(cos(ANG), sin(ANG), 0.0);

    /* ── Protección del texto ─────────────────────────────────────────────
       Dos máscaras con la misma elipse y distinto rigor: el cuerpo del haz en
       reposo puede vivir bajo el texto al 7%, los pulsos no pasan del 2%. La
       luz concentrada hace más daño al contraste por unidad de brillo que el
       velo quieto — medido, no estimado.

       Los umbrales (0.80 y no 0.55) salen del banco WCAG, no del ojo. Este
       fondo SUMA luz, al revés que el anterior, que solo modelaba un degradado
       multiplicando: aquí una fibra brillante sí puede subir la luminancia
       bajo una letra, y con el arranque en 0.55 la máscara ya iba al 42% en el
       borde del titular. Medido ahí: el ciruela de marca #AD74C3 de las dos
       líneas de acento caía a 1.34:1 contra el fondo — el peor punto de todo
       el hero, y muy por debajo del 3:1 que pide texto grande. */
    float outer = 1.0 - smoothstep(1.25, 2.15, rk) * 0.18;
    float mBody = mix(0.07, 1.0, smoothstep(0.80, 1.80, rk)) * outer;
    float mEvent = mix(0.02, 1.0, smoothstep(0.95, 1.70, rk)) * outer;

    /* Banda de la navbar. Sus enlaces son texto de 14 px al 70% de blanco
       sobre barra TRANSPARENTE mientras el hero está arriba, así que son el
       objetivo más exigente del encuadre —4.5:1— y caen justo donde el haz va
       a plena intensidad, fuera de la elipse del contenido. Sin esta banda se
       medían 1.27:1.

       Va en PÍXELES CSS y no en fracción de alto porque la barra mide 72 px
       mida lo que mida la ventana: en fracción, la protección sobraba en un
       portátil y faltaba en un monitor alto. */
    float navPx = (1.0 - vUv.y) * uRes.y / max(uPx, 0.001);
    float navBand = smoothstep(66.0, 150.0, navPx);
    mBody *= mix(0.26, 1.0, navBand);
    mEvent *= mix(0.10, 1.0, navBand);

    /* Bolsillo para el indicador de scroll. Es un control, y cae MUY fuera de
       la elipse del contenido —justo donde el campo va a plena intensidad—,
       así que se protege aparte: su aro tiene que sostener 3:1 contra lo peor
       que el fondo ponga debajo (WCAG 1.4.11). */
    float scr = length((vUv - vec2(0.5, 0.060)) / vec2(0.058, 0.072));
    mBody *= mix(0.24, 1.0, smoothstep(0.0, 1.40, scr));
    mEvent *= mix(0.08, 1.0, smoothstep(0.0, 1.40, scr));

    float minR = MIN_PX * uPx / max(uRes.y, 1.0);
    float invFocus = 1.0 / max(uFocus, 0.05);
    float introBlur = (1.0 - uIntro) * INTRO_BLUR;

    vec3 light = vec3(0.0);

    /* ── Los seis planos ──────────────────────────────────────────────────*/
    for (int l = 0; l < LAYERS; l++) {
      float fl = float(l);
      float a = fl / float(LAYERS - 1);
      float zc = Z_NEAR * pow(Z_FAR / Z_NEAR, a);   // profundidad en el centro

      /* El plano, INCLINADO. La normal se aparta del eje de la cámara lo justo
         para que el escorzo se vea sin que el plano llegue a ponerse de canto:
         con estos valores el horizonte del plano —donde el escorzo sería
         infinito— cae en x≈2.3, casi tres anchos de encuadre a la derecha, así
         que dentro de cuadro no hay ni punto de fuga ni apelmazamiento. */
      vec3 n = normalize(vec3(mix(TILT_A, TILT_B, a), 0.13 * sin(fl * 1.7), 1.0));

      /* Intersección rayo-plano. El offset se elige para que el rayo central
         corte el plano exactamente a la profundidad zc, y así la escalera de
         profundidades sigue siendo la que dice Z_NEAR..Z_FAR. */
      float denom = max(dot(n, rd), 0.10);
      float tt = n.z * zc / denom;
      vec3 P = rd * tt;

      float zz = max(P.z, 0.22);
      float s = FOCAL / zz;                    // magnificación en ESTE píxel

      /* Base del plano: e1 a lo largo de la fibra, e2 a través. Se obtiene
         proyectando la dirección del haz dentro del plano, así que las fibras
         siguen siendo paralelas entre sí dentro de cada plano por muy
         inclinado que esté. */
      vec3 e1 = normalize(g - n * dot(n, g));
      vec3 e2 = cross(n, e1);
      float u = dot(P, e1);
      float vPlane = dot(P, e2);

      /* Ondulación del plano: dos armónicos para que la fibra respire sin
         repetirse. La pendiente sale del primero —el segundo aporta un 12% y
         no paga su coseno— y sirve para medir la distancia PERPENDICULAR a la
         fibra: sin ella, una fibra inclinada sale más gruesa que una recta. */
      float ph = fl * 2.39 + t * 0.055;
      float wv = WAVE_A * (sin(u * WAVE_F + ph)
                         + 0.5 * sin(u * WAVE_F * 1.83 + ph * 1.7 + 0.9));
      float slope = WAVE_A * WAVE_F * cos(u * WAVE_F + ph);
      float invSlope = inversesqrt(1.0 + slope * slope);

      /* La deriva y el desfase de capa van SOLO al patrón, no a la geometría:
         el haz se queda donde está y lo que corre por dentro son las fibras. */
      float vv = vPlane + wv + t * DRIFT_W * (0.82 + 0.36 * a) + fl * 5.13;

      /* Óptica de este píxel. Todo se mide con zz —que cambia píxel a píxel
         dentro del mismo plano—, y de ahí sale el gradiente de nitidez a lo
         largo de la fibra. */
      float spS = SP_W * s;
      float coreS = max(CORE_W * s, minR);
      float sig = BLUR_MIN + APERTURE * abs(s / FOCAL - invFocus) + introBlur;
      sig = min(sig, BLUR_CAP * spS);

      float wid = sqrt(coreS * coreS + sig * sig);
      float ampA = coreS / wid;                // conservación de energía
      float fog = exp(-(zz - Z_NEAR) * FOG);

      /* Sección del haz. Ahora es de verdad una sección: BEAM_R es un radio
         en el MUNDO, así que el plano cercano solo ve el corazón del haz —muy
         magnificado— y el lejano lo ve entero y se apaga por arriba y por
         abajo. Un cono de fibras visto desde dentro, y sale gratis de tener
         cámara. Se mide sobre la coordenada geométrica del plano y no sobre el
         patrón: el haz se queda quieto y lo que corre son las fibras.

         Va antes del bucle para poder DESCARTAR el plano entero: fuera del
         cauce no hay nada que sumar, y ese descarte es coherente por warp
         —depende de la geometría, no del patrón—, así que se salta de verdad. */
      float env = exp(-(vPlane / BEAM_R) * (vPlane / BEAM_R));
      if (env < 0.015) continue;

      float body = 0.0;
      float hot = 0.0;
      float bead = 0.0;
      float occ = mix(OCC_NEAR, OCC_FAR, a);

      float pl = PULSE_W * s;                  // longitud del pulso, pantalla
      float pw = pl + 1.35 * sig;              // y lo que el desenfoque la abre

      /* Las tres fibras candidatas alrededor del píxel. El perfil tiene COLA
         —es lo que lo hace parecer luz— así que recortar en la primera vecina
         podría dejar un escalón; lo que lo impide es que el velo de abajo
         entra en cuanto la anchura llega al 45% del paso, y por debajo de ahí
         la cola a paso y medio vale 0.010 · BODY_GAIN ≈ 1/255. Fueron cinco
         candidatas hasta que el banco de rendimiento dijo lo que costaban: a
         cinco, 3.6 ms por frame a 2560×1440 en una RTX 4050; a tres y con el
         dpr en 1.75, el hero de un portátil retina sale por 1.63 ms. Un fondo
         no puede llevarse la décima parte del frame. */
      float gi = floor(vv / SP_W);
      for (int j = 0; j < 3; j++) {
        float id = gi + float(j) - 1.0;
        vec3 h = hash31(id + fl * 61.7);

        /* Cada fibra lleva su PROPIA ondulación además de la del plano. Es la
           diferencia entre un haz y un peinado: sin esto las fibras de un
           plano son curvas paralelas idénticas y el ojo lo lee como tela. */
        float c = (id + 0.5 + (h.x - 0.5) * JIT) * SP_W
                + STR_A * sin(u * STR_F + h.z * 6.2832);
        float d = abs(vv - c) * s * invSlope;  // distancia en pantalla

        /* ── El perfil ──────────────────────────────────────────────────────
           No es una gaussiana. Una gaussiana se apaga tan deprisa que la fibra
           se lee como un TRAZO —un borde limpio y nada alrededor—, y esto
           tiene que leerse como LUZ. El perfil es (1+x²)^-3/2: núcleo estrecho
           y cola larga, que es la firma de una fuente luminosa vista a través
           de aire. Su integral vale exactamente 2, así que la amplitud
           core/anchura sigue conservando la energía al desenfocar —desenfocar
           atenúa, siempre— y además cuesta una raíz y una división en vez de
           una exponencial. */
        float x2 = (d * d) / (wid * wid);
        float prof = inversesqrt(1.0 + x2) / (1.0 + x2);

        /* Ocupación e identidad salen del MISMO sorteo, reescalado: así una
           fibra no puede estar a la vez casi ausente y a pleno brillo. */
        float bright = step(h.y, occ) * (0.42 + 0.58 * fract(h.y * 7.31));
        float w0 = ampA * bright;

        /* Ranura vacía: no hay fibra que evaluar. Una de cada tres lo está, y
           la divergencia es barata porque la ocupación no depende del píxel
           —todos los píxeles de un warp consultan las MISMAS ranuras—, así que
           el warp entero salta a la vez. */
        if (w0 <= 0.0) continue;

        body += w0 * prof;

        /* Núcleo incandescente. El cubo del perfil solo vale algo en el eje
           mismo de la fibra, y ampA solo vale 1 si el plano está EN FOCO: las
           dos condiciones juntas hacen que este blanco aparezca únicamente en
           la fibra nítida, y que se apague solo al desenfocar sin necesidad de
           ninguna condición. Es lo que separa una fibra que conduce luz de una
           línea de color claro. */
        hot += w0 * prof * prof * prof * ampA;

        /* El pulso. Viaja a lo largo de la fibra a su propia velocidad, y su
           huella es el perfil de la fibra a través por una campana a lo largo.
           Al desenfocar, las dos se abren a la vez y la cuenta de luz se
           convierte en un ORBE cuya amplitud cae con el ÁREA — que es
           exactamente lo que le pasa a un punto luminoso ante un objetivo
           abierto, y por qué solo los pulsos más brillantes sobreviven al
           primer plano. */
        float pu = (fract(t * (0.045 + 0.055 * h.z) + h.x * 3.17) - 0.5) * SPAN_W;
        float du = (u - pu) * s / pw;
        /* A tres sigmas la cuenta aporta 1.6·10⁻⁴ — dos órdenes por debajo del
           cuanto de 8 bits—, y el pulso está en cuadro una fracción pequeña
           del tiempo, así que esta guarda se salta la exponencial en la gran
           mayoría de los píxeles sin cambiar un solo valor emitido. */
        if (abs(du) < 3.0) bead += w0 * (pl / pw) * prof * exp(-du * du);
      }

      /* ── El velo ──────────────────────────────────────────────────────────
         Con el plano muy desenfocado la suma de tres fibras deja de valer: la
         campana de una fibra alcanza a varias vecinas y el conjunto ya no es
         una suma de líneas sino un velo uniforme. Ese límite tiene valor
         exacto —la suma de gaussianas de paso sp converge a √π·r/sp— así que
         en vez de disimular el corte con más candidatas se interpola hacia el
         valor límite. Es exacto en los dos extremos y no deja costura en el
         medio: donde una fibra sale de la ventana de tres, su aportación ya la
         está dando el velo. */
      /* Velo: con el plano muy desenfocado, la cola de cada fibra alcanza a
         varias vecinas y el conjunto deja de ser una suma de líneas para ser
         un velo continuo. Ese límite tiene valor exacto —la suma de perfiles
         de paso sp converge a 2·r/sp, la integral del perfil dividida por el
         paso— así que en vez de disimular el corte con más candidatas se
         interpola hacia el valor límite: exacto en los dos extremos y sin
         costura en el medio. */
      float wash = 2.0 * (coreS / spS) * occ * 0.71;
      body = mix(body, wash, smoothstep(0.45, 0.95, wid / spS));

      /* Color por profundidad. El fondo se va al ciruela de la marca y el
         primer plano a la lavanda clara: aire, no filtro. */
      vec3 tint = mix(vec3(0.855, 0.725, 0.905), vec3(0.482, 0.243, 0.624), a);

      /* ── Aberración cromática longitudinal ──────────────────────────────
         El detalle más pequeño de todo el archivo y el que más trabaja. Un
         objetivo real no enfoca todas las longitudes de onda en el mismo
         plano, así que lo desenfocado POR DELANTE del foco y lo desenfocado
         POR DETRÁS no tiran al mismo color: uno se va al frío y el otro al
         cálido. El ojo no sabe nombrarlo, pero distingue perfectamente una
         imagen fotografiada de una dibujada, y esta es una de las señales por
         las que lo hace.

         El signo sale gratis —ya está calculado en la disparidad— y el efecto
         se apaga solo en lo que está nítido, porque va escalado por (1-ampA):
         una fibra en foco no tiene por qué teñirse de nada. Amplitud del 5%:
         a partir del 8% se lee como un error de color y no como una lente. */
      float side = clamp((s / FOCAL - invFocus) * 2.6, -1.0, 1.0);
      vec3 fringe = mix(vec3(1.030, 0.988, 0.958), vec3(0.952, 0.984, 1.055),
                        0.5 + 0.5 * side);
      tint *= mix(vec3(1.0), fringe, 1.0 - ampA);

      vec3 pale = mix(tint, vec3(0.949, 0.906, 1.0), 0.62);

      light += fog * env * (tint * body * BODY_GAIN * mBody
                          + vec3(0.97, 0.94, 1.0) * hot * HOT_GAIN * mBody
                          + pale * bead * BEAD_GAIN * mEvent);
    }

    /* ── Composición ──────────────────────────────────────────────────────
       Base: el mismo degradado diagonal del resto del sitio
       (#3D1A4E → #2A0E3F → #1E0A2E). El parámetro va de 0 arriba-izquierda a 1
       abajo-derecha; vUv.y va invertida respecto al "to-br" de CSS. */
    float grad = clamp((vUv.x + (1.0 - vUv.y)) * 0.5, 0.0, 1.0);
    /* La rampa va un 22% por debajo de la del resto del sitio (#2F143D →
       #210B31 → #170824 en vez de #3D1A4E → #2A0E3F → #1E0A2E). No es otro
       color: es el MISMO ciruela con menos luz, y tiene que serlo porque aquí
       la luz se SUMA. Sobre el lienzo claro del resto de secciones, una fibra
       a plena intensidad se quedaba en un tono más de púrpura; sobre este, la
       misma fibra es luz. El fondo de respaldo de la sección acompaña. */
    vec3 col = mix(vec3(0.186, 0.080, 0.239), vec3(0.129, 0.043, 0.193),
                   smoothstep(0.0, 0.55, grad));
    col = mix(col, vec3(0.092, 0.030, 0.140), smoothstep(0.45, 1.0, grad));

    /* Respiración del conjunto: 34 s de periodo, por debajo del umbral en que
       el ojo detecta el ciclo pero ya perceptible como algo vivo. */
    float breathe = 0.97 + 0.03 * sin(t * 0.185);

    /* La luz se SUMA. No hay ni una mezcla que sustituya el ciruela de la
       marca: el fondo es aire iluminado, no pintura. */
    col += light * breathe * mix(0.55, 1.0, uIntro);

    /* Viñeta: misma elipse y mismo color que el resto del sitio. Aquí cierra
       un punto más que en el fondo anterior porque el marco es donde el haz
       llega más denso, y una profundidad se lee mejor con las esquinas
       apagadas. */
    float vd = length((vUv - vec2(0.5, 0.55)) / vec2(0.75, 0.65));
    col = mix(col, vec3(0.059, 0.016, 0.094), smoothstep(0.48, 1.10, vd) * 0.38);

    /* Grano: en el rango ciruela oscuro los degradados bandean bastante más
       que en el resto de la gama, y a 8 bits se ve. */
    float grain = fract(sin(dot(vUv * uRes, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) * 0.020;

    /* Por construcción nada llega al techo, pero el clamp deja la garantía
       escrita en vez de depender de que nadie suba una ganancia. */
    gl_FragColor = vec4(clamp(col, 0.0, 0.98), 1.0);
  }
`;

/* Red de seguridad de rendimiento. Este shader resuelve seis intersecciones
   rayo-plano y dieciocho fibras por píxel: medido en una RTX 4050, 1.63 ms por
   frame en un hero de 1280×720 a dpr 1.75, y 0.59 ms en un móvil. Cabe de
   sobra en 16.7 ms ahí, pero una integrada vieja puede ir diez veces más
   lenta, y entonces el fondo se come el frame entero.

   Así que no se supone nada: se MIDE. Si tras el arranque la media de frame se
   pasa de ~22 ms, el campo baja a dpr 1 —tres veces menos píxeles— y se queda
   ahí. Un solo escalón y sin vuelta atrás: un dpr que sube y baja según la
   carga produce un parpadeo de nitidez mucho peor que el dpr bajo. */
const PERF_WINDOW = 90;
const PERF_BUDGET = 0.022;

function Aperture({ reducedMotion }: { reducedMotion: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { size, viewport, invalidate } = useThree();
  const setDpr = useThree((s) => s.setDpr);
  const perf = useRef({ acc: 0, n: 0, dropped: false });

  /* Del cursor solo hace falta la ALTURA —que elige plano de enfoque— y si hay
     cursor o no. La x no se guarda porque ya no la usa nadie: era del paralaje.
     Van en refs porque cambian cada frame y no deben provocar renders. */
  const target = useRef({ y: 0.5, on: 0 });
  const pointerOn = useRef(0);
  const focus = useRef(idleIndex(reducedMotion ? FROZEN_TIME : 0));
  const intro = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: reducedMotion ? FROZEN_TIME : 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uPx: { value: 1 },
      uIntro: { value: reducedMotion ? 1 : 0 },
      uFocus: { value: planeZ(idleIndex(reducedMotion ? FROZEN_TIME : 0)) },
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
       repintaría y el haz quedaría con el aspecto anterior — y aquí el aspecto
       decide la forma del hueco central, no solo el encuadre. */
    invalidate();
  }, [size, viewport.dpr, invalidate]);

  useEffect(() => {
    if (reducedMotion) return;

    /* En pantallas táctiles no hay cursor que seguir; escuchar solo puntero
       fino evita que un tap deje el foco clavado en un plano cualquiera. */
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const onMove = (e: PointerEvent) => {
      /* Y invertida: el origen del cursor está arriba y el del espacio abajo. */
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
    const t = mat.uniforms.uTime.value + dt;
    mat.uniforms.uTime.value = t;

    /* Entrada con easeInOutSine: el objetivo arranca rápido, cierra a ritmo
       constante y frena al llegar. Con rampa lineal el corte se nota en los
       dos extremos. */
    if (intro.current < 1) {
      intro.current = Math.min(1, intro.current + dt / INTRO_SECONDS);
      mat.uniforms.uIntro.value = 0.5 - 0.5 * Math.cos(Math.PI * intro.current);
    }

    /* Entrada y salida del cursor, con su propia inercia y normalizada por
       delta para que sea igual a 60 y a 120 Hz. Es un fundido entre dos mandos
       del mismo foco —el barrido en reposo y el puntero—, y va lento (~510 ms)
       a propósito: al sacar el ratón de la ventana, el foco tiene que volver al
       vaivén sin dar un tirón. La altura del puntero NO se pre-suaviza; la
       suaviza el motor de enfoque de abajo, que es el único que debe tener
       constante de tiempo aquí. */
    pointerOn.current +=
      (target.current.on - pointerOn.current) * (1 - Math.pow(0.02, dt)) * 0.5;

    /* ── El foco ──────────────────────────────────────────────────────────
       En reposo, el plano de enfoque deriva despacio y los planos se van
       resolviendo por turnos: el fondo respira aunque nadie toque nada, que es
       lo único que ve un móvil.

       Con el cursor, el foco lo manda la ALTURA del puntero, y no es una
       asignación arbitraria: en un volumen en fuga, lo que está abajo en el
       encuadre está más cerca de la cámara. Bajar el cursor trae el primer
       plano; subirlo se va al fondo. Es lo ÚNICO que el ratón gobierna: nada
       se mueve de sitio al moverlo, solo cambia qué plano está nítido.

       La persecución es más lenta que la del paralaje —tau ≈ 415 ms frente a
       255 ms— a propósito: un motor de enfoque tiene inercia, y esa demora es
       justo lo que hace que se lea como un objetivo y no como un filtro.

       Y se persigue el ÍNDICE de plano, no la distancia: la conversión a
       distancia (planeZ) es la que hace que el objetivo se pose en cada plano
       en vez de pasarlo de largo. */
    const idle = idleIndex(t);
    const pulled = target.current.y * (LAYERS - 1);
    const goal = idle + (pulled - idle) * pointerOn.current;
    focus.current += (goal - focus.current) * (1 - Math.pow(FOCUS_TAU, dt));
    mat.uniforms.uFocus.value = planeZ(focus.current);

    /* Medida de rendimiento (§ PERF_WINDOW). Empieza a contar cuando la
       entrada ha terminado: durante el arranque conviven la hidratación, la
       compilación del shader y las animaciones del titular, y ninguna de las
       tres dice nada sobre lo que cuesta este campo en régimen. */
    if (!perf.current.dropped && intro.current >= 1) {
      perf.current.acc += dt;
      perf.current.n += 1;
      if (perf.current.n >= PERF_WINDOW) {
        if (perf.current.acc / perf.current.n > PERF_BUDGET) {
          perf.current.dropped = true;
          setDpr(1);
        }
        perf.current.acc = 0;
        perf.current.n = 0;
      }
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      {/* Sin glslVersion a propósito: ShaderMaterial (a diferencia de
          RawShaderMaterial) se compila SIEMPRE como "#version 300 es" con
          defines de compatibilidad para varying y gl_FragColor. Fijar GLSL1
          aquí no rompería este shader —no usa derivadas—, pero deja el archivo
          a una línea de distancia de romperse en cuanto alguien añada una. */}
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

export default function ApertureBackground() {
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
        /* 1.75 y no 2. El coste de este shader crece con el número de
           píxeles y aquí casi todo el cuadro es velo de baja frecuencia: lo
           único que gana con densidad es el núcleo de la fibra enfocada, que
           ya mide más de un píxel por el suelo de MIN_PX. Medido en una RTX
           4050 a 2560×1440: 2x costaba 3.6 ms por frame. */
        dpr={[1, 1.75]}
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
        <Aperture reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
