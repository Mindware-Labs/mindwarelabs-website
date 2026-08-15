"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* ─────────────────────────────────────────────────────────────────────────
   Fondo del hero — "la teselación que se ajusta".

   La idea antes que el efecto. El titular promete lo contrario de un producto
   de catálogo: un sistema formado ALREDEDOR de un negocio concreto. Eso, dicho
   en geometría, es exactamente una celda de Voronoi — la región de puntos más
   cercanos a una semilla que a cualquier otra. Ninguna celda es reutilizable
   en otro sitio: su forma la deciden sus vecinas.

   El campo no está dibujado, está RESUELTO: cada píxel busca su semilla más
   próxima y mide su distancia EXACTA a la frontera, que es la mediatriz con la
   vecina que se la disputa (construcción de Íñigo Quílez).

   Y no se DIBUJA: se ILUMINA. Esa es la decisión que gobierna todo lo demás.
   Una primera versión trazaba cada frontera como una línea luminosa de grosor
   constante, y un contorno uniforme alrededor de cada forma es literalmente el
   lenguaje del cel-shading: por fina que sea la línea, la lectura es de dibujo
   animado. Aquí no hay ni una línea. Cada tesela es una FACETA con su propia
   inclinación bajo una única luz rasante fija, y la estructura se ve porque
   cada plano devuelve la luz de otra manera — como una piedra tallada o una
   chapa plegada. Las juntas no se ven todas igual: la arista que mira a la luz
   la recoge y la que le da la espalda se queda en sombra, y esa asimetría es
   la diferencia entre una superficie y un contorno pintado.

   De ahí que TODO el modelado sea multiplicativo sobre el degradado de la
   marca. La superficie no pinta colores nuevos: solo devuelve más o menos la
   luz que recibe, así que el ciruela del sitio nunca se contamina.

   Los dos acontecimientos siguen la misma regla y ninguno añade luz propia:

     · cada ciclo, una onda cruza el campo y lo LEVANTA un poco a su paso, de
       modo que las facetas cambian de orientación y la luz las encuentra de
       otra forma. Lleva un desfase por tesela: cada pieza la recibe un
       instante antes o después que su vecina;
     · el cursor no ilumina nada. ES UNA SEMILLA MÁS —la teselación se
       recalcula con él dentro, así que su celda le quita área a las vecinas—,
       el dominio se abre a su alrededor y la superficie cede en una comba
       continua bajo el puntero, como una lámina apoyada en un punto.

   Regla del mundo, y no se rompe en ninguna línea de abajo: LA LUZ REVELA LA
   SUPERFICIE, NUNCA LA SUSTITUYE.
   ───────────────────────────────────────────────────────────────────────── */

/* Duración del labrado inicial: el plano entra liso y el relieve cuaja desde
   el contenido hacia fuera, en lugar de aparecer de golpe. */
const INTRO_SECONDS = 2.4;

/* Pose congelada para prefers-reduced-motion. Elegida, no arbitraria: a 4.6 s
   la onda va por el 42% del recorrido, así que la composición estática
   conserva la franja de superficie levantada en vez de quedarse en un plano
   liso. */
const FROZEN_TIME = 4.6;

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
  uniform float uPx;      // dpr: mantiene el grosor de muro constante en px CSS
  uniform vec2  uMouse;   // cursor suavizado, 0..1, con Y hacia arriba
  uniform float uPointer; // 0 sin cursor sobre la página, 1 con cursor
  uniform float uIntro;   // 0..1, cristalizado inicial

  varying vec2 vUv;

  /* Centro del bloque de contenido, medido en el navegador: la unión de
     titular, párrafo y CTAs está centrada en v≈0.42 tanto en escritorio como
     en móvil. Es también el origen del campo: la teselación se organiza en
     torno a este punto, no en torno al centro geométrico del viewport. */
  const vec2 CEN = vec2(0.5, 0.42);

  /* Lado de tesela objetivo, en píxeles CSS, y topes al número de teselas a lo
     alto del encuadre. Son DOS valores porque el alto no dice nada del sitio
     disponible en un móvil: ahí lo que aprieta es el ancho, y con la referencia
     puesta solo en el alto cabían tres teselas de lado a lado. Medido contra el
     fondo anterior a 390×780: 2,6% de píxeles con estructura frente al 10% de
     aquel — un hero prácticamente vacío. Con 72 px el teléfono recupera unas
     cinco teselas de ancho. Los topes evitan que un 4K se llene de teselas
     diminutas y que una ventana muy baja se quede con dos. */
  const float CELL_WIDE = 128.0;
  const float CELL_NARROW = 72.0;
  const float CELLS_MIN = 5.0;
  const float CELLS_MAX = 11.0;

  /* Deriva máxima de una semilla respecto al centro de su celda, en fracción
     de celda. El tope no es estético: la búsqueda del muro recorre la ventana
     3×3 alrededor de la celda ganadora, y eso solo es exacto mientras ninguna
     vecina de Delaunay quede a dos celdas. Contrastado por fuerza bruta contra
     un Voronoi exacto de ventana 7×7, 3,8 millones de muestras por valor:

         0.24 → 0 fallos      0.28 → 50 fallos
         0.26 → 0 fallos      0.30 → 780 fallos, hasta 5·10⁻² de error

     y un fallo no es un matiz: es el muro entero desaparecido a lo largo de
     varios píxeles, moviéndose con la animación. 0.25 deja margen sobre el
     límite medido sin volver regular la teselación. */
  const float JITTER = 0.25;

  /* ── La luz ─────────────────────────────────────────────────────────────
     Una sola luz direccional, fija, y RASANTE. Rasante y no cenital porque con
     la luz de frente todas las facetas devuelven casi lo mismo y el relieve
     desaparece; inclinada, la diferencia entre dos planos vecinos es máxima y
     la teselación se lee sin necesidad de dibujar ni una línea.

     HALF es el vector intermedio entre la luz y la vista (0,0,1), precalculado:
     el brillo especular sale de él y no hace falta normalizar nada por píxel. */
  const vec3 LIGHT = vec3(-0.5508, 0.4206, 0.7210);
  const vec3 HALF = vec3(-0.2969, 0.2267, 0.9276);

  /* Inclinación propia de cada faceta y geometría del bisel. Valores de panel
     labrado, no de terreno: pendientes suaves y bisel estrecho, que es lo que
     separa una superficie noble de un relieve de plastilina. */
  const float TILT = 0.042;
  const float BEVEL_PX = 4.5;
  const float BEVEL_SLOPE = 0.26;
  const float SEAM_PX = 1.15;
  const float SHINE = 44.0;
  const float SEAM_DEPTH = 0.20;
  const float SPEC_GAIN = 0.15;
  const float DOME = 0.62;
  const float SWELL = 0.40;

  /* Periodo del barrido de luz. 13 s: lo bastante espaciado como para que sea
     un acontecimiento y no un latido. */
  const float PULSE_T = 13.0;

  /* Alcance del frente en unidades de la retícula. La esquina más lejana cae
     sobre 10 con el rango de densidad de abajo; 12.5 garantiza que el frente
     sale de cuadro antes de reiniciarse. */
  const float PULSE_REACH = 12.5;

  /* ── Semillas ───────────────────────────────────────────────────────────
     hash22 de Dave Hoskins. Determinista: la teselación es idéntica en cada
     carga y no depende de ninguna textura. */
  vec2 hash22(vec2 c) {
    vec3 p3 = fract(vec3(c.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  /* Oscilación periódica y suave SIN trigonometría: onda triangular pasada por
     smootherstep. Derivada nula en los dos extremos, así que la semilla frena
     y vuelve sin codo visible.

     No es micro-optimización: el diagrama evalúa nueve semillas por píxel y
     una versión con sin/cos gastaría 36 transcendentales por píxel a pantalla
     completa — el precio de un fondo que no puede permitirse ni un frame. */
  float wobble(float u) {
    float a = abs(2.0 * fract(u) - 1.0);
    return a * a * a * (a * (a * 6.0 - 15.0) + 10.0);
  }

  /* Posición de la semilla DENTRO de su celda, en 0..1. */
  vec2 seedOffset(vec2 cell, float t, float jit) {
    vec2 h = hash22(cell);
    /* Dos frecuencias distintas por eje: el recorrido es una figura de
       Lissajous lenta y no un vaivén en diagonal. */
    float ax = wobble(t * (0.021 + 0.019 * h.x) + h.x);
    float ay = wobble(t * (0.017 + 0.023 * h.y) + h.y * 1.7 + 0.37);
    return vec2(0.5) + jit * (vec2(ax, ay) * 2.0 - 1.0);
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

    /* Espacio isótropo: una celda tiene que salir igual de ancha que de alta,
       así que la x se corrige por aspecto. Unidad = alto del viewport. */
    vec2 p = (vUv - CEN) * vec2(aspect, 1.0);

    /* Radio elíptico del contenido: 1 justo en el borde del bloque de texto. */
    float re = length((vUv - CEN) / OBS);

    /* ── El campo ─────────────────────────────────────────────────────────
       La retícula es uniforme en q; lo que varía es CÓMO se llega a q. Esta
       dilatación radial hace que la misma celda cubra más pantalla cerca del
       contenido y menos en la periferia: teselas amplias y calmadas bajo el
       titular, tejido fino hacia el marco.

       Al ser una deformación del DOMINIO y no de las semillas, la retícula
       sigue siendo regular en q y el diagrama no puede romperse: no hay muros
       que desaparezcan ni celdas plegadas. Y como el grosor se mide con las
       derivadas de q, el muro conserva su ancho en píxeles pese a todo. */
    float cells = clamp(uRes.y / (uPx * mix(CELL_NARROW, CELL_WIDE, k)),
                        CELLS_MIN, CELLS_MAX);
    float dens = mix(0.70, 1.62, smoothstep(0.24, 2.40, re));

    /* El cursor separa las celdas a su alrededor: la contracción del dominio
       en su entorno hace que la misma tesela cubra más pantalla. El sistema
       abre sitio donde apuntas — y como también es deformación del dominio,
       tampoco puede romper el diagrama. */
    vec2 pm = (uMouse - CEN) * vec2(aspect, 1.0);
    vec2 dm = p - pm;
    float rm = length(dm);
    float open = mix(0.50, 1.0, smoothstep(0.0, 0.52, rm));
    open = mix(1.0, open, uPointer);

    vec2 q = (pm + dm * open) * dens * cells;

    /* La semilla del cursor vive en el mismo espacio. La apertura se anula en
       su propio centro, así que basta con aplicarle la dilatación radial. */
    float reM = length((uMouse - CEN) / OBS);
    vec2 qm = pm * mix(0.70, 1.62, smoothstep(0.24, 2.40, reM)) * cells;

    /* Unidades de q por píxel de dibujo. Se toma de las derivadas del propio
       q —que es suave— y no de las de la distancia al muro, que tiene un
       pliegue en cada vértice y dejaría ahí un punto de grosor equivocado. */
    float qpp = max(length(dFdx(q)), length(dFdy(q)));
    qpp = max(qpp, 1e-6);

    /* Cristalizado: las semillas entran casi alineadas y se sueltan. */
    float jit = JITTER * mix(0.35, 1.0, uIntro);

    /* ── Recogida: las nueve semillas de la ventana, una sola vez ─────────
       La construcción habitual hace dos barridos —uno para encontrar la
       semilla más próxima y otro, recentrado en ella, para medir el muro— y
       evalúa dieciocho semillas por píxel. Aquí el primer barrido GUARDA las
       nueve y el segundo las reutiliza tal cual.

       No es un atajo a ojo: contrastado contra un Voronoi de ventana 7×7
       recentrada en la celda ganadora, 0 discrepancias en 15,4 millones de
       muestras repartidas en doce instantes y cinco posiciones de cursor,
       incluida la celda del propio cursor.

       Y la evaluación de semillas es la que manda en el coste: con esto el
       fondo cuesta 1,28 ms por frame a 2994×1890 —el hero de un portátil
       retina— frente a los 0,76 ms del campo de flujo al que sustituye,
       medidos los dos en caliente sobre la misma GPU. Con dos barridos no
       cabía en ese presupuesto. */
    vec2 ip = floor(q);
    vec2 fp = q - ip;

    vec2 S[9];
    vec2 mr = vec2(9.0);   // vector del píxel a su semilla
    float md = 64.0;

    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 r = g + seedOffset(ip + g, t, jit) - fp;
        S[(j + 1) * 3 + (i + 1)] = r;
        float d = dot(r, r);
        if (d < md) { md = d; mr = r; }
      }
    }

    /* El cursor entra en el concurso como una semilla más. */
    vec2 rc = qm - q;
    float hasCursor = step(0.02, uPointer);
    float own = 0.0;
    if (hasCursor > 0.5 && dot(rc, rc) < md) {
      md = dot(rc, rc);
      mr = rc;
      own = 1.0;
    }

    /* ── Distancia EXACTA a la frontera ───────────────────────────────────
       La frontera entre dos semillas es su mediatriz, así que la distancia del
       píxel al muro es su proyección sobre la dirección que las une. El mínimo
       sobre las vecinas da el muro; el segundo mínimo, el vértice. */
    float w1 = 64.0;
    float w2 = 64.0;
    /* Dirección del muro más próximo: es hacia donde cae el bisel de la
       faceta, y por tanto lo que decide qué aristas recogen luz y cuáles se
       quedan en sombra. Sin ella solo se puede dibujar un contorno. */
    vec2 wdir = vec2(0.0);

    for (int k = 0; k < 9; k++) {
      vec2 dr = S[k] - mr;
      float dd = dot(dr, dr);
      if (dd > 1e-5) {
        vec2 un = dr * inversesqrt(dd);
        float e = dot(0.5 * (mr + S[k]), un);
        w2 = min(w2, max(e, w1));
        if (e < w1) { w1 = e; wdir = un; }
      }
    }

    if (hasCursor > 0.5) {
      vec2 dr = rc - mr;
      float dd = dot(dr, dr);
      if (dd > 1e-5) {
        vec2 un = dr * inversesqrt(dd);
        float e = dot(0.5 * (mr + rc), un);
        w2 = min(w2, max(e, w1));
        if (e < w1) { w1 = e; wdir = un; }
      }
    }

    /* ── Identidad de celda ───────────────────────────────────────────────
       Cada tesela lleva su propio sorteo: ninguna se comporta igual que su
       vecina, que es justo lo que el fondo tiene que decir. */
    vec2 seedQ = q + mr;
    vec2 ch = hash22(floor(seedQ) + vec2(11.7, 3.1));

    /* Entrada: el plano está liso y el relieve CUAJA desde el contenido hacia
       fuera. No aparecen teselas de la nada — la misma superficie se labra. */
    float ir = mix(0.0, PULSE_REACH * 1.3, uIntro);
    float relief = 1.0 - smoothstep(ir, ir + 2.2, length(seedQ));

    /* ── Protección del texto ─────────────────────────────────────────────
       Dos máscaras con la misma elipse y distinto rigor: el muro en reposo
       puede vivir bajo el texto al 11%, el frente y el cursor no pasan del
       3,5%. La luz concentrada hace más daño al contraste por unidad de brillo
       que la estructura quieta — medido, no estimado. */
    float rk = length((vUv - CEN) / MSK);

    /* Disolución hacia el marco: sin ella la teselación llega uniforme hasta
       el borde y se lee como papel pintado. */
    float outer = 1.0 - smoothstep(1.15, 2.05, rk) * 0.62;
    float mStruct = mix(0.11, 1.0, smoothstep(0.55, 1.55, rk)) * outer;
    float mEvent = mix(0.035, 1.0, smoothstep(0.70, 1.50, rk))
                 * (1.0 - smoothstep(1.15, 2.05, rk) * 0.45);

    /* Bolsillo para el indicador de scroll. Es un control, y cae MUY fuera de
       la elipse del contenido — justo donde el campo va a plena intensidad—,
       así que se protege aparte. Medido con el banco WCAG sobre este mismo
       shader: sin el bolsillo, y con el cursor encima del propio indicador
       (que es exactamente donde el usuario lo pone para pulsarlo), su aro al
       60% se quedaba en 2,91:1, por debajo del 3:1 que pide 1.4.11 para el
       borde de un control. */
    float scr = length((vUv - vec2(0.5, 0.060)) / vec2(0.058, 0.072));
    mStruct *= mix(0.24, 1.0, smoothstep(0.0, 1.40, scr));
    mEvent *= mix(0.08, 1.0, smoothstep(0.0, 1.40, scr));

    /* ── Barrido de luz ───────────────────────────────────────────────────
       El acontecimiento del ciclo, y no es luz añadida: es una onda que cruza
       la superficie. */
    float phase = fract(t / PULSE_T);
    float front = phase * PULSE_REACH;
    /* El radio es el del PÍXEL, no el de la semilla, así que la onda cruza la
       superficie de forma continua; y lleva un desfase por tesela, así que
       cada pieza la recibe un instante antes o después que su vecina. La
       primera versión medía al centro de la celda y encendía la tesela entera
       de golpe: con brillo plano eso son azulejos parpadeando. */
    float rPix = length(q) + (ch.x - 0.5) * 0.55;
    float dw = (rPix - front) / 0.90;
    float wave = exp(-dw * dw)
               * smoothstep(0.0, 0.10, phase)
               * (1.0 - smoothstep(0.62, 0.92, phase));

    /* Y no ilumina: LEVANTA. La pendiente de la onda inclina las facetas a su
       paso —hacia delante en la cresta, al revés en la cola— y por eso el
       barrido se ve por lo que hace con la luz, no por un aumento de brillo.
       Subir el brillo solo aclaraba las aristas que YA estaban iluminadas, que
       es precisamente donde menos se nota. */
    vec2 swell = q * inversesqrt(max(dot(q, q), 1e-6))
               * (dw * wave) * SWELL * mEvent;

    /* ── Cursor ───────────────────────────────────────────────────────────
       Su celda existe de verdad (entró en el concurso de semillas) y las de
       alrededor se han abierto (deformación del dominio). Lo único que se
       añade aquí es que su faceta se orienta MÁS hacia la luz, así que recoge
       brillo. No hay ninguna mancha de color siguiendo al ratón. */
    float lamp = uPointer * exp(-rm * rm * 3.4);

    /* Respiración del conjunto: 34 s de periodo, por debajo del umbral en que
       el ojo detecta el ciclo pero ya perceptible como algo vivo. */
    float breathe = 0.97 + 0.03 * sin(t * 0.185);

    /* ── La superficie ────────────────────────────────────────────────────
       Aquí es donde este fondo deja de ser un diagrama. La versión anterior
       dibujaba cada frontera como un TRAZO luminoso de grosor constante, y un
       contorno uniforme alrededor de cada forma es, literalmente, el lenguaje
       del cel-shading: por muy fina que sea la línea, la lectura es de dibujo
       animado. Aquí no hay ni una línea dibujada.

       Cada tesela es una FACETA con su propia inclinación, y lo único que hay
       es una luz rasante fija. La estructura se ve porque cada plano devuelve
       la luz de forma distinta, igual que en una piedra tallada o en una chapa
       plegada. Y sobre todo: las juntas NO se ven todas igual. La faceta se
       dobla hacia su muro más próximo, así que la arista que mira a la luz la
       recoge y la que le da la espalda se queda en sombra — que es la
       diferencia entre una superficie real y un contorno pintado. */
    float ePx = w1 / qpp;                       // distancia al muro, en píxeles

    /* Relieve del bisel: 1 justo en la junta, 0 en el centro de la tesela. */
    float bev = 1.0 - smoothstep(0.0, BEVEL_PX * uPx, ePx);
    bev *= bev;

    /* Si dos juntas se acercan a menos de dos píxeles hay muaré: el relieve se
       apaga antes de llegar ahí. El umbral va en píxeles de dibujo y NO se
       escala con el dpr a propósito — a más densidad de píxel sí cabe más
       detalle. */
    float legible = 1.0 - smoothstep(0.55, 1.30, qpp);

    /* Normal de la faceta: inclinación propia más la caída del bisel. La z
       grande mantiene las pendientes suaves; esto es un panel labrado, no un
       terreno. */
    /* Comba del cursor: la superficie cede muy poco bajo el puntero, como una
       lámina apoyada en un punto. Va aquí y no en la faceta a propósito — al
       inclinar la celda ENTERA, el salto de brillo en su frontera convertía la
       tesela en una figura plana recortada, que es justo el lenguaje del que
       se trata de huir. La comba es continua y cruza las juntas. */
    vec2 dome = dm * DOME * exp(-rm * rm * 5.0) * uPointer;

    vec3 nrm = normalize(vec3(
      ((ch - 0.5) * TILT + wdir * bev * BEVEL_SLOPE) * relief * legible
      + dome + swell, 1.0));

    float diff = dot(nrm, LIGHT) * 0.5 + 0.5;
    float spec = pow(max(dot(nrm, HALF), 0.0), SHINE);

    /* Sombra de contacto en la junta: finísima, y es lo único que oscurece. Un
       grabado se lee por la sombra que deja, no por un filo brillante. */
    float seam = exp(-ePx / (SEAM_PX * uPx)) * relief * legible;

    /* ── Composición ──────────────────────────────────────────────────────
       Base: el mismo degradado diagonal del resto del sitio
       (#3D1A4E → #2A0E3F → #1E0A2E). El parámetro va de 0 arriba-izquierda a 1
       abajo-derecha; vUv.y va invertida respecto al "to-br" de CSS. */
    float grad = clamp((vUv.x + (1.0 - vUv.y)) * 0.5, 0.0, 1.0);
    vec3 col = mix(vec3(0.239, 0.102, 0.306), vec3(0.165, 0.055, 0.247),
                   smoothstep(0.0, 0.55, grad));
    col = mix(col, vec3(0.118, 0.039, 0.180), smoothstep(0.45, 1.0, grad));

    /* Modelado. Todo lo que sigue es MULTIPLICATIVO sobre el degradado de la
       marca: la superficie no pinta colores nuevos, solo devuelve más o menos
       la luz que recibe. Es la razón principal de que esto lea formal — el
       ciruela del sitio nunca se contamina, únicamente se modela.

       Cada tesela lleva además su propio albedo, un ±7% que impide que la
       superficie se lea como una trama de una sola pieza. */
    float shade = mix(1.0, 0.945 + 0.115 * diff, mStruct * relief);
    col *= shade * mix(1.0, 0.965 + 0.072 * ch.y, mStruct) * breathe;

    /* Junta grabada: la sombra de contacto. Es lo ÚNICO que dibuja la frontera
       —una sombra, no un filo— y en los vértices se ahonda, como se ahonda un
       rincón real. */
    float corner = 1.0 + 0.55 * exp(-(w2 / qpp) / (SEAM_PX * uPx));
    col *= 1.0 - SEAM_DEPTH * seam * corner * mStruct;

    /* Brillo del bisel. Solo lo recogen las aristas orientadas hacia la luz;
       las contrarias se quedan en sombra, y es exactamente esa asimetría la
       que separa una superficie de un contorno. El barrido y el cursor no
       añaden luz propia: suben la respuesta especular de la faceta. */
    vec3 cSpec = mix(vec3(0.851, 0.722, 0.902), vec3(0.784, 0.957, 1.0),
                     smoothstep(1.1, 2.2, rk) * 0.35);
    float gloss = 1.0 + (1.2 * wave + 1.4 * lamp + 0.8 * own * uPointer) * mEvent;
    col += cSpec * spec * relief * legible * mStruct * gloss * SPEC_GAIN;

    /* Viñeta: misma elipse y mismo color que el resto del sitio, algo
       suavizada porque aquí el interés visual vive cerca del borde. */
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

function Tessellation({ reducedMotion }: { reducedMotion: boolean }) {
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
       aspecto decide la forma del hueco central, no solo el encuadre. */
    invalidate();
  }, [size, viewport.dpr, invalidate]);

  useEffect(() => {
    if (reducedMotion) return;

    /* En pantallas táctiles no hay cursor que seguir; escuchar solo puntero
       fino evita que un tap deje una celda extra clavada en mitad del campo. */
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

    /* Cristalizado con easeInOutSine: el frente arranca rápido, cruza el
       encuadre a velocidad constante y frena al salir. Con una rampa lineal el
       corte se notaba al empezar y al terminar. */
    if (intro.current < 1) {
      intro.current = Math.min(1, intro.current + dt / INTRO_SECONDS);
      mat.uniforms.uIntro.value = 0.5 - 0.5 * Math.cos(Math.PI * intro.current);
    }

    /* Lerp normalizado por delta para que la inercia sea igual a 60 y a 120 Hz.
       La base 0.02 da una constante de tiempo de ~255 ms: la celda del cursor
       persigue al puntero con un retardo perceptible, que es lo que hace que
       la reorganización se lea como algo con masa en vez de como un sprite
       pegado al ratón. */
    const k = 1 - Math.pow(0.02, dt);
    current.current.x += (target.current.x - current.current.x) * k;
    current.current.y += (target.current.y - current.current.y) * k;
    current.current.on += (target.current.on - current.current.on) * k * 0.5;

    mat.uniforms.uMouse.value.set(current.current.x, current.current.y);
    mat.uniforms.uPointer.value = current.current.on;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      {/* Sin glslVersion a propósito. El shader usa dFdx/dFdy, que en ESSL 1.00
          exigen la directiva #extension GL_OES_standard_derivatives — y esa
          directiva tiene que ir antes de cualquier otro token, cosa imposible
          aquí porque three antepone su propio prefijo. Lo que lo hace funcionar
          es que ShaderMaterial (a diferencia de RawShaderMaterial) se compila
          SIEMPRE como "#version 300 es" con defines de compatibilidad para
          varying y gl_FragColor, y en ESSL 3.00 las derivadas son núcleo.
          Cambiar esto a RawShaderMaterial o fijar GLSL1 deja el campo sin
          ningún muro. */}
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

export default function TessellationBackground() {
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
        /* El muro es un pelo sub-píxel: es de lo poco que gana de verdad con
           densidad. Por encima de 2x el coste crece con el cuadrado y ya no
           queda nada más que resolver. */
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
        <Tessellation reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
