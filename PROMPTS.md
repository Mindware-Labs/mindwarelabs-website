# Prompts de imagen y de UI

Catálogo curado de prompts para producir imagen (heroes, secciones, texturas) y componentes de interfaz con el acabado del sitio: editorial, escultórico, sobrio y preciso. Es material de preparación: aquí no se aprueba ninguna imagen ni se ejecuta nada. Lo visual sigue mandando en [DESIGN.md](DESIGN.md) y la verdad de producto en [PRODUCT.md](PRODUCT.md); si un prompt choca con ellos, se corrige el prompt.

## 0. Antes de usar un prompt

**Cómo se produce.** Coste cero: ni créditos, ni suscripciones, ni licencias. Toda imagen sale de un render propio con lo que ya está instalado: Blender (Cycles) para fotografía de producto, o three.js/R3F cuando la escena vive en la página. Los generadores de pago, también los de Figma y Canva conectados, no se usan.

**Qué es cada prompt.** Un brief de escena: describe objeto, materiales, luz, cámara y composición con medidas, en el lenguaje de la fotografía de producto. Está en inglés para que cualquier persona o agente que monte la escena lo lea igual; las notas van en español. La sección 2.1 traduce cada término a ajustes de la escena.

**Sin referencias ajenas.** Ningún prompt nombra marcas, estudios, fotógrafos, productos ni webs de referencia. La elegancia sale de describir bien luz, material y composición, no de imitar a nadie.

**Sin personas.** No se fabrican caras, manos ni equipos ficticios: el sitio no publica nada que no sea real (PRODUCT.md › Evidence on Hand). La única persona que aparece es el fundador, con su foto real.

## 1. Lenguaje de color

El morado es la segunda tinta, nunca la primera. En imagen se traduce así:

| Papel | En el sitio | Cómo se escribe en el prompt | Peso en el encuadre |
|---|---|---|---|
| Fondo claro | `muted` #F5F4F7 | `seamless pale cool-gray paper backdrop, no horizon line` | 55–65 % |
| Fondo oscuro (tramo `.dark`) | `background` oscuro #1E1B22 | `seamless deep charcoal backdrop, neutral, no colored glow` | 55–65 % |
| Estructura | Tinta #1E1B22 | `matte charcoal`, `bead-blasted graphite aluminum`, `soft black` | 25–35 % |
| Neutros de apoyo | Blanco y gris #5B5563 | `satin white ceramic`, `frosted glass`, `brushed light steel` | libre |
| Acento | Amatista #7A3A8E | `one single deep amethyst violet element` | 10 % como máximo, un solo elemento |

Reglas:

- El acento va en **un solo elemento** del objeto y siempre se escribe con la palabra `single`. Nunca en el fondo, la luz, los reflejos ni la atmósfera.
- Ninguna luz de la escena lleva color: todas son blancas o, en el bodegón cálido, de temperatura cálida. Una luz morada tiñe todo el encuadre.
- El tono exacto del acento se ajusta en el material y se comprueba en posproducción (sección 7): sus medios tonos iluminados, cerca de #7A3A8E.

## 2. Anatomía de un prompt

Todos siguen el mismo orden: de lo que es a cómo se ve.

```
[tipo de imagen] of [sujeto con medidas relativas], [materiales], [detalle de acabado],
[composición y espacio negativo], [fondo], [luz], [cámara y foco], [tono].
Avoid: [lista fija] + [lista del prompt].
Frame: [relación de aspecto] → [tamaño de salida].
```

Variables que se rellenan en cada uso:

| Variable | Qué es | Ejemplos |
|---|---|---|
| `{OBJECT}` | El sujeto, siempre un objeto fabricado y abstracto | `a modular lattice of nodes and rods`, `a stack of five square plates` |
| `{MATERIALS}` | Dos o tres materiales neutros | `bead-blasted graphite aluminum, satin white ceramic, frosted glass` |
| `{ACCENT_PART}` | La única pieza en amatista | `the third plate`, `one single node`, `one machined insert` |
| `{SPACE}` | Dónde queda limpio para el texto | `wide empty space on the left`, `empty upper half` |
| `{BACKDROP}` | Claro u oscuro (sección 1) | `seamless pale cool-gray paper backdrop` |
| `{LIGHT}` | Uno de los esquemas de la sección 3.6 | `one large overhead softbox, gentle fill from the left` |
| `{FRAME}` | Encuadre de la sección 6 | `16:10 → 2400 × 1500` |

Lista fija de lo que no puede aparecer (`Avoid`), en todos los prompts:

```
text, letters, numbers, logo, watermark, people, face, hands, cables, circuit board, neon, glow, particles, purple background, violet light, colored glow, gradient backdrop, vignette, lens flare, smooth plastic, toy look, cartoon, illustration
```

### 2.1 Del prompt a la escena

| Término del prompt | En Blender (Cycles) | En three.js/R3F |
|---|---|---|
| `one large overhead softbox` | Luz de área grande (≈ 2 × el objeto) sobre él, 4–6 veces la potencia del relleno | `RectAreaLight` grande o entorno HDRI de estudio suave |
| `gentle fill from the left` | Segunda luz de área, ancha y débil, a la izquierda | Luz direccional débil, sin sombra |
| `bead-blasted aluminum` | Metálico 1, rugosidad 0,55–0,7, ruido fino en el relieve | `MeshPhysicalMaterial` metálico, `roughness` 0,6, mapa de normales de ruido |
| `satin white ceramic` | No metálico, rugosidad 0,3–0,4, capa de barniz débil | `clearcoat` 0,3, `roughness` 0,35 |
| `frosted glass` | Transmisión 1, rugosidad 0,4–0,6, grosor real | `transmission` 1, `roughness` 0,5, `thickness` > 0 |
| `anodized aluminum` (acento) | Metálico 1, rugosidad 0,3–0,4, color base ajustado hasta que el medio tono dé #7A3A8E | Igual, con `color` corregido en sRGB |
| `machined chamfers` | Modificador de bisel, 2–3 segmentos | Geometría con bisel (`RoundedBoxGeometry` o modelo exportado) |
| `100mm lens, f/11, everything in focus` | Cámara de 100 mm, profundidad de campo desactivada | Cámara de FOV estrecho (≈ 14–20°), sin desenfoque |
| `base fades into the backdrop` | Fundido horneado en composición, sobre el 18–22 % inferior | Plano de fondo del mismo color y sombra de contacto suave |

## 3. Heroes

Formato común: una sola imagen, estática, con el objeto anclado y espacio negativo limpio para el titular y la única acción. El texto y los controles nunca se hornean en la imagen: van en HTML, encima o al lado.

### 3.1 Objeto de estudio sobre papel (claro)

El hero por defecto. Un objeto de ingeniería fotografiado como producto, sobre el fondo exacto de la sección.

```
Studio product photograph of {OBJECT}, an abstract precision-engineered assembly, made of {MATERIALS}, with {ACCENT_PART} in deep amethyst violet anodized aluminum as the single accent. Softly rounded corners, fine machined chamfers, subtle tactile surface grain, no smooth plastic surfaces. The object is centered and occupies at most the middle 40 percent of the frame width, {SPACE}. {BACKDROP}; the base of the object fades softly into the backdrop. One large overhead softbox with gentle fill from the left, soft contact shadows, no hard specular highlights. Three-quarter view (about 35° of rotation) from slightly above (12–15°), 100mm lens, f/11, everything in sharp focus. Calm, minimal, high-end industrial design editorial.
Avoid: [lista fija].
Frame: 16:10 → 2400 × 1500, and 4:5 → 900 × 1125 from the same scene.
```

- El encuadre vertical sale de la misma escena con otra cámara, nunca de otro objeto.

### 3.2 Bodegón editorial con luz cálida controlada (claro)

Más atmósfera, misma sobriedad. La calidez viene solo de la temperatura de la luz; el fondo sigue siendo neutro.

```
Editorial still life photograph of {OBJECT} resting on a seamless pale cool-gray paper sweep, made of {MATERIALS}, with {ACCENT_PART} in deep amethyst violet as the single accent. Low raking warm light from the right at 3200K through a large diffuser, long soft shadow falling to the left across the paper, delicate falloff, deep but open shadows that keep detail. Generous negative space, object placed on the right third, {SPACE}. Visible fine grain of the materials, crisp edges. 85mm lens, f/8, quiet and confident mood.
Avoid: [lista fija], harsh sunlight, window frame, plants, props.
Frame: 16:10 → 2400 × 1500.
```

- La sombra larga es el único elemento expresivo: comprobar que no invade la zona del texto.
- En posproducción se neutraliza el papel a #F5F4F7 aunque la luz sea cálida, o la costura con la sección se nota.

### 3.3 Tramo oscuro cinematográfico

Para un hero o un tramo `.dark`. Clave baja, luz de recorte, el objeto emerge del fondo.

```
Low-key cinematic studio photograph of {OBJECT}, made of {MATERIALS}, with {ACCENT_PART} in deep amethyst violet anodized aluminum as the single accent, catching a thin line of light. Seamless deep charcoal backdrop, neutral, no colored glow. A narrow strip softbox behind and above the object draws a crisp rim light along the edges; a faint front fill keeps the shadow side readable. The object occupies the middle third of the frame, {SPACE}, and dissolves into darkness at the base. Tactile surfaces, machined chamfers, fine grain. 100mm lens, f/11, everything in focus, restrained and precise.
Avoid: [lista fija], smoke, haze, fog, reflections on the floor.
Frame: 16:10 → 2400 × 1500.
```

- El fondo final es #1E1B22 exacto (el `background` del tramo oscuro). Nada de negro puro: se nota la costura.
- En oscuro el acento pierde contraste: lo que lo hace leer es la línea de luz sobre la pieza, no subirle la saturación.

### 3.4 Macro de material

Cuando el hero o una sección piden textura en vez de objeto: un detalle tan cerca que se lee como superficie.

```
Extreme close-up macro photograph of the edge where {MATERIALS} meet, a machined chamfer catching soft light, with a thin sliver of deep amethyst violet anodized aluminum as the single accent. Shallow but controlled depth of field, the chamfer line in sharp focus, the rest falling off gently. Large soft side light, micro texture of the bead-blasted surface clearly visible, no dust, no scratches. Abstract, architectural, calm. 120mm macro lens, f/5.6.
Avoid: [lista fija], dust, fingerprints, scratches.
Frame: 3:2 → 1800 × 1200.
```

- Es el único prompt con desenfoque: en Blender, profundidad de campo activada con el foco en el chaflán.

### 3.5 Hero con tarjetas integradas

La imagen deja zonas limpias, de forma y tamaño conocidos, donde el HTML pondrá tarjetas o controles. Las tarjetas no se renderizan.

```
Studio product photograph of {OBJECT}, made of {MATERIALS}, with {ACCENT_PART} in deep amethyst violet as the single accent, placed in the upper right of the frame. The lower third of the frame is a completely clean, evenly lit area of {BACKDROP} with no shadows or objects, reserved for interface elements; the left half is also clean. One large overhead softbox, soft contact shadow kept tight under the object. Three-quarter view, 90mm lens, f/11, everything in focus, minimal editorial.
Avoid: [lista fija], any shadow on the lower area.
Frame: 16:10 → 2400 × 1500.
```

- Las tarjetas del HTML siguen DESIGN.md › Cards (fondo `card`, borde `border`, `rounded-xl`, sin sombra). En un tramo oscuro, `card` es más claro que el fondo: la zona reservada tiene que ser lisa para que el borde de 1px se lea.

### 3.6 Esquemas de luz

| Esquema | Texto para `{LIGHT}` | Uso |
|---|---|---|
| Cenital suave | `one large overhead softbox, gentle fill from the left, soft contact shadows` | Producto claro, por defecto |
| Rasante cálida | `low raking warm light from the right at 3200K through a large diffuser, long soft shadow` | Bodegón editorial |
| Recorte | `narrow strip softbox behind and above, crisp rim light, faint front fill` | Tramos oscuros |
| Lateral ancha | `large soft side light from the left, deep open shadows, no hotspots` | Macro y texturas |

### 3.7 Sujetos de partida para `{OBJECT}`

Todos se leen como «un sistema construido con cuidado». Ninguno sugiere encaje, puzle ni piezas hechas a medida (el sitio ya no se presenta como software a la medida).

| Sujeto | Texto | Qué cuenta |
|---|---|---|
| Despiece por capas | `five identical square plates stacked vertically with narrow even air gaps, aligned on one axis, thin cylindrical pins at the corners` | Capas de un sistema |
| Retícula de nodos | `a precise three-dimensional lattice of small spherical nodes joined by thin rods, arranged on a regular grid` | Integraciones; eco de los nodos del logo |
| Monolito mecanizado | `a single rectangular monolith with one deep machined channel running through it` | Plataforma, base sólida |
| Módulos en fila | `a row of identical rounded modules on a shared rail, one slightly lifted` | Proceso por pasos |
| Esfera seccionada | `a sphere cut into concentric shells, one shell rotated open to reveal the core` | Datos e IA, profundidad |

## 4. Estética: series, texturas y transiciones

### 4.1 Serie de objetos para servicios

Seis servicios, seis objetos de una misma familia. La coherencia la da la escena: un solo archivo con la misma luz, la misma cámara y los mismos materiales, donde solo cambia el objeto.

```
Studio product photograph of {OBJECT}, part of a consistent series of abstract engineered objects, made of bead-blasted graphite aluminum and satin white ceramic, with {ACCENT_PART} in deep amethyst violet as the single accent. Centered, occupying the middle half of a square frame, seamless pale cool-gray paper backdrop, one large overhead softbox, soft contact shadow. Three-quarter view from slightly above, 100mm lens, f/11.
Avoid: [lista fija].
Frame: 1:1 → 1200 × 1200.
```

- En una cuadrícula de seis, el acento por imagen es pequeño pero se suma. Si en la vista ya hay un botón `secondary`, valorar dejar los objetos solo en tinta y blanco.

### 4.2 Texturas de superficie

Fondos táctiles para bloques grandes, siempre casi planos. Se usan a baja presencia: si se lee como «fondo con textura», sobra.

```
Flat top-down view of a seamless sheet of {MATERIAL}, evenly lit by a very large diffused light, extremely subtle fine grain, no objects, no edges, no shadows, uniform tone close to {TONE}, tileable.
Avoid: [lista fija], pattern, stains, folds.
Frame: 3:2 → 1800 × 1200, tileable.
```

- `{MATERIAL}`: `uncoated cotton paper`, `bead-blasted aluminum`, `frosted glass`. `{TONE}`: `pale cool gray` en claro, `deep charcoal` en oscuro.
- En Blender se hace con ruido procedimental en coordenadas repetibles y cámara ortográfica; se comprueba que las costuras no se ven al repetir.
- Prohibido: degradados, desenfoques decorativos y glassmorphism (DESIGN.md › Don'ts). Una textura nunca lleva acento morado.

### 4.3 Pares para transiciones

Dos estados del mismo objeto para un cambio suave entre secciones (fundido o barrido, siempre con `prefers-reduced-motion`). Salen de la misma escena: solo se mueven las piezas.

```
State A: ...{OBJECT} fully assembled, plates closed with no gaps...
State B: ...the same {OBJECT} in an exploded view, plates separated by even air gaps along the same axis...
```

- Si la transición vive en la página, la escena de R3F puede interpolar entre los dos estados en vez de cruzar dos imágenes.

## 5. Componentes de UI

Los componentes reales ya existen (`components/ui/button.tsx`, `components/ui/alert.tsx`) y su especificación está en DESIGN.md › Components. Estos prompts son para un agente de código: exploran o construyen sobre el sistema, nunca al margen de él.

### 5.1 Exploración de acabados

```
Crea una página solo de desarrollo (responde 404 en producción, como /design-system) que muestre lado a lado, sin tocar components/ui:
- La familia de botones en sus tres tamaños principales (sm, default, lg) y sus siete variantes, en filas alineadas, con hover, foco, pulsado, deshabilitado y cargando.
- Los cuatro avisos (success, warning, error, info), con y sin acciones.
- Las dos cosas en claro y dentro de un tramo className="dark".
El objetivo es comparar simetría de rellenos, peso relativo de las variantes y lo discreto que queda el tinte de los avisos. Solo roles semánticos y utilidades tipográficas de DESIGN.md; nada de hex ni tamaños genéricos de Tailwind. Copy de muestra en EN y ES.
```

### 5.2 Familia de botones

```
Revisa components/ui/button.tsx contra DESIGN.md › Components › Buttons, sin cambiar la API pública.
Objetivo: una familia compacta y simétrica.
- Tamaños xs 28, sm 36, default 44 y lg 52 px; relleno horizontal ≈ 0,4 × alto; 4px menos del lado del icono (data-icon).
- Todas las variantes con borde de 1px (transparente si no se ve), para medir igual a igual tamaño.
- default en tinta; secondary en morado sólido solo para la acción de conversión, única acción sólida de su vista; soft, outline, ghost, destructive y link como dice la tabla.
- Estados: foco de 2px en ring con 2px de separación; pulsado scale(0.97) en 150ms con ease-out, solo sin prefers-reduced-motion; deshabilitado con tonos propios, sin opacidad; loading que conserva el ancho.
- Solo roles semánticos, nada de hex ni tamaños genéricos de Tailwind.
Comprueba en /design-system, en claro y en oscuro, en EN y ES, a 375px y en escritorio. Mide el contraste de cada par nuevo.
```

### 5.3 Avisos

```
Revisa components/ui/alert.tsx contra DESIGN.md › Components › Alerts.
Objetivo: avisos con borde sutil y jerarquía clara, sin bloques de color pesados.
- Rejilla icono 20px + texto, 12px de separación, relleno 16px, rounded-xl, borde de 1px del estado.
- Color pleno solo en el icono; título text-label 600 en foreground; cuerpo text-body-sm en foreground/80.
- info neutra: fondo info-soft y borde info-border, morado solo en el icono.
- Una forma de icono distinta por estado (CircleCheck, TriangleAlert, OctagonAlert, Info). Nunca una barra lateral de color.
- role="alert" solo para errores tras una acción; role="status" para confirmaciones; sin rol en avisos estáticos.
Comprueba los cuatro estados en claro y en oscuro, y el contraste del cuerpo sobre cada fondo de estado.
```

### 5.4 Hero

```
Construye el hero a partir de la imagen aprobada en public/media/. Lee antes AGENTS.md, DESIGN.md y PRODUCT.md.
- Sección en el fondo exacto de la imagen (bg-muted en claro; className="dark" si la imagen es oscura).
- <picture> decorativo (alt=""), AVIF y WebP, encuadre ancho desde lg y vertical por debajo, width/height fijos y fetchPriority="high".
- Un h1 con text-display (primer tramo en foreground, segundo en muted-foreground, sin morado), una frase de prueba real y una sola acción: Button secondary, tamaño lg.
- El texto no pisa el objeto: deja al menos gap-grid de aire. Copy en lib/translations.ts, EN y ES.
- Entrada solo de opacidad, una vez, respetando prefers-reduced-motion. CLS 0.
Verifica de 320 a 1920 px en los dos idiomas, sin desbordamiento horizontal.
```

### 5.5 Qué skill usar en cada paso

| Paso | Skill |
|---|---|
| Dirección visual y crítica de una propuesta | `impeccable` (critique, polish), `design-taste-frontend`, `frontend-design` |
| Acabado de estados de botón e interacción | `emil-design-eng` |
| Investigar cómo resuelven un patrón los mejores productos, sin copiar | `ui-research` |
| Movimiento de entrada y transiciones | `animate`, `choreograph` |
| Probar el peor caso de texto (ES más largo, nombres extremos) | `break-ui` |
| Accesibilidad antes de dar por bueno | `design:accessibility-review` |
| Saltos de maquetación al cargar la imagen | `fix-layout-shift` |
| Escenas y materiales en three.js | `threejs-shaders` |

## 6. Encuadres por uso

| Uso | Relación | Salida final | Cámara |
|---|---|---|---|
| Hero ancho | 16:10 | 2400 × 1500 | 90–100 mm, tres cuartos, 12–15° de elevación |
| Hero vertical (móvil) | 4:5 | 900 × 1125 | La misma escena, 100 mm, objeto algo más grande |
| Imagen de sección | 3:2 | 1800 × 1200 | 85–100 mm |
| Serie de servicios | 1:1 | 1200 × 1200 | 100 mm, idéntica en las seis |
| Banda panorámica | 21:9 | 2520 × 1080 | 85 mm, objeto en un tercio |
| Textura | 3:2, repetible | 1800 × 1200 | Ortográfica, cenital |

Se renderiza al doble de la salida y se reduce: los cantos biselados quedan limpios sin subir las muestras.

## 7. Posproducción y aceptación

Ningún render va directo al sitio. Pasos, con herramientas gratuitas ya instaladas (numpy/Pillow, Blender):

1. Llevar el fondo al valor exacto de la sección (#F5F4F7 en claro, #1E1B22 en oscuro), con una diferencia máxima de 1/255 en los cuatro bordes.
2. Hornear el fundido de la base en el 18–22 % inferior.
3. Comprobar el acento: medios tonos de la pieza amatista cerca de #7A3A8E y una cuota de 10 % como máximo de la superficie visible.
4. Revisar al 100 %: sin texto, marcas, cantos deformes ni artefactos.
5. Exportar AVIF y WebP en los tamaños de la sección 6.

Una imagen pasa solo si se entiende como un objeto fabricado (no como ilustración), el acento es un solo elemento claro, el objeto deja limpia la zona del texto y no muestra nada que el sitio no pueda respaldar.

## 8. Plan orquestado: el hero con el símbolo en un solo material

Plan del 2026-12-18. Aquí no se ejecuta nada: cada fase dice qué entra, qué sale, cuándo está hecha y el prompt para el agente que la haga. La dirección, el diagnóstico y las reglas de composición están en [HERO-DIRECTION.md](HERO-DIRECTION.md).

### 8.1 Decisiones

| Tema | Decisión |
|---|---|
| Pieza | Concepto 1: el símbolo de Mindware como escultura de un solo material (HERO-DIRECTION.md › 2.1). Cerámica blanca satinada sobre fondo oscuro |
| Tono | Oscuro (tramo `.dark`, fondo #1E1B22), el que fija HERO-DIRECTION.md por defecto |
| Morado | Solo en el botón de la llamada. La pieza no lleva color |
| Visualización | Se prueban dos encuadres, A · Lateral y B · Anclada abajo (HERO-DIRECTION.md › 4), con el layout real, antes de elegir uno |
| Producción | Coste cero: Blender 5.3 (Cycles), ya instalado, por script y sin interfaz. Nada de servicios de pago |

### 8.2 Fases y orden

```
F0 Skills ───────────────────────────────┐ (en paralelo, no bloquea)
F1 Símbolo vectorial → F2 Escena → F3 Render A y B → F4 Posproducción ─┐
F5 Página de comparación (puede empezar con imágenes de prueba) ───────┴→ F6 Revisión y elección → F7 Integración
```

F0, F1 y F5 no dependen entre sí y pueden ir en sesiones separadas. F2 necesita F1; F6 necesita F4 y F5.

### 8.3 F0 · Skills para el formato 3D

**Objetivo.** Tener instaladas, revisadas, las skills que ayudan a modelar, iluminar y renderizar en Blender y, si la pieza llega a vivir en la página, a trabajar con three.js/R3F.

**Ya disponible.** `threejs-shaders` (a nivel de usuario). Las de diseño del proyecto (`impeccable`, `design-taste-frontend`, `emil-design-eng`, `break-ui`, `fix-layout-shift`) cubren la revisión.

**Candidatas** (búsqueda del 2026-12-18; nada verificado más allá de sus fichas):

| Prioridad | Skill | Para qué | Requisito | Comando de instalación |
|---|---|---|---|---|
| 1 | `blender-production` (randroids-dojo/skills) | Flujo de producción en Blender | Revisar si exige MCP | `npx skills add randroids-dojo/skills --skill blender-production` |
| 1 | `blender-3d` (smithery/ai) | Modelado, materiales y render | Add-on blender-mcp y `uvx blender-mcp` | `npx skills add smithery/ai --skill blender-3d` |
| 2 | `threejs-react-three-fiber` (CloudAI-X/threejs-skills) | Escena en R3F, si la pieza pasa a la página | Ninguno: un solo SKILL.md, sin scripts | `npx skills add cloudai-x/threejs-skills` |
| 2 | `r3f-best-practices` (emalorenzo/three-agent-skills) | Reglas de rendimiento y estructura en R3F | Ninguno declarado | `npx skills add emalorenzo/three-agent-skills --skill r3f-best-practices` |
| 3 | blender-skills (kevinbadi) | Pulido de producto y giros de cámara vía MCP | Blender MCP; orientado a vídeo | No prioritaria: el hero es estático |

**Criterio.** Prioridad 1 si sirve al render estático de Blender; 2 si solo sirve a una escena en la página; 3, descartada salvo que cambie el formato. Una skill que exija Blender MCP añade un add-on y un servidor: se pregunta antes de instalarlos (son gratis, pero son instalaciones).

**Resultado (2026-12-18).** F0 hecha. Cada candidata se clonó aparte, se leyeron su SKILL.md y sus scripts, y lo instalado se comparó byte a byte con lo revisado.

| Skill | Estado | Commit | Notas de la revisión |
|---|---|---|---|
| `blender-production` | Instalada | Randroids-Dojo/skills `be343d8` | MIT. Usa Python dentro de Blender y MCP solo si existe: funciona sin interfaz y sin add-ons. Scripts: diagnóstico de escena, resumen de tiempos, un puente de archivos opcional que solo ejecuta scripts de una carpeta permitida, y `sequence_tools.py`, que llama a ffmpeg en local para vídeo. Nada de red ni claves |
| `threejs-react-three-fiber` | Instalada | CloudAI-X/threejs-skills `0e18186` | MIT. Un solo SKILL.md, sin scripts. Escrita para three r186, fiber 9.8 y drei 10.7; el proyecto usa three 0.184, fiber 9.6 y drei 10.7 |
| `r3f-best-practices` | Instalada | emalorenzo/three-agent-skills `f950f95` | MIT. Solo markdown (SKILL.md y reglas), sin scripts |
| `blender-3d` | Descartada | — | Exige el add-on blender-mcp y un servidor por `uvx`; `blender-production` cubre lo mismo sin instalar nada más. Su repositorio de origen no es público con el nombre de la ficha |
| blender-skills (kevinbadi) | Descartada | — | Orientada a vídeo (giros de cámara en ProRes) y a modelos importados; el hero es una imagen estática |

Uso en el plan: `blender-production` en F2, F3 y F4; las dos de three.js solo si la pieza llega a vivir en la página.

**Hecho cuando.** Cada skill instalada está en `.claude/skills/` y en `skills-lock.json`, su SKILL.md y sus scripts se han leído antes de instalarla, y aquí queda anotado cuáles se instalaron y cuáles se descartaron y por qué.

```
Investiga e instala las mejores skills para producir una pieza 3D estática en Blender (y, en segundo plano, para three.js/R3F). Parte de la tabla de PROMPTS.md › 8.3, compruébala en GitHub y busca alternativas mejores.
- Antes de instalar, lee el SKILL.md y cualquier script de cada candidata. Descarta las que ejecuten código remoto, pidan claves o servicios de pago.
- Instala en el proyecto con `npx skills add` para que queden en .claude/skills/ y en skills-lock.json.
- Si una exige Blender MCP (add-on y servidor), no lo instales: anótalo y pregunta.
- Anota en PROMPTS.md › 8.3 qué instalaste, qué descartaste y por qué.
No toques código del sitio.
```

### 8.4 F1 · El símbolo en vectorial

**Entrada.** `public/images/logos/logo_transparent_background.png` (símbolo y texto en morado). No hay SVG del logo en el repo.
**Salida.** `symbol.svg` fuera del repo (carpeta de trabajo del render): solo el símbolo, un único color, contornos cerrados, sin el texto.
**Hecho cuando.** Superpuesto al PNG a la misma escala, el contorno se aparta como mucho 1 px a 1000 px de ancho; los huecos entre lóbulos, pistas y nodos se conservan; nada redibujado a mano.

```
Extrae el símbolo de Mindware (los dos lóbulos y las pistas con nodos, sin el texto «mindware labs») de public/images/logos/logo_transparent_background.png y conviértelo en un SVG de contornos cerrados, fuera del repo.
- Recorta el símbolo detectando la columna vacía que lo separa del texto, umbraliza el alfa y traza los contornos con numpy/Pillow (marching squares y simplificación con tolerancia baja). No hay potrace ni OpenCV: si hace falta instalar algo, pregunta antes.
- Conserva los huecos interiores (agujeros) y la forma exacta: el logo no se redibuja, ni se estira ni se recorta (PRODUCT.md › Brand Commitments).
- Comprueba superponiendo el SVG rasterizado al PNG: diferencia ≤ 1 px a 1000 px de ancho. Entrega el SVG y la imagen de la comprobación.
```

### 8.5 F2 · La escena en Blender

**Salida.** Un script de Blender (`build_scene.py`, fuera del repo) que construye la escena desde cero a partir de `symbol.svg`, y dos cámaras, A y B.
**Hecho cuando.** `blender -b -P build_scene.py` crea la escena sin errores y sin abrir la interfaz.

| Parte | Especificación |
|---|---|
| Pieza | Símbolo extruido con su contorno exacto, profundidad ≈ 12 % de su ancho, bisel en todas las aristas (2–3 segmentos), sin deformar |
| Material | Cerámica blanca satinada: no metálico, rugosidad 0,3–0,4, barniz débil, ruido muy fino en el relieve. Un solo material, sin color |
| Fondo | Plano infinito y mundo en #1E1B22; nada de suelo con horizonte |
| Luz | Principal: área grande, lateral, desde el lado del texto (izquierda). Relleno muy débil a la derecha. Recorte fino detrás. Todas blancas |
| Cámara A · Lateral | Pieza en la mitad derecha, centrada en altura, ≤ 45 % del ancho; giro 30–35°, elevación 10–15°, 100 mm, sin desenfoque |
| Cámara B · Anclada abajo | Pieza a la derecha cortada por el borde inferior, texto arriba a la izquierda; elevación 5–8°, 85 mm, la base se funde con el fondo |

```
Usa la skill blender-production. Escribe un script de Blender 5.3 (Cycles) que, sin interfaz (`blender -b -P build_scene.py`), construya la escena de PROMPTS.md › 8.5 a partir de symbol.svg: símbolo extruido y biselado en cerámica blanca satinada, fondo #1E1B22, tres luces blancas y dos cámaras (A · Lateral y B · Anclada abajo). Todo fuera del repo.
- Usa el brief de HERO-DIRECTION.md › 5 (concepto 1) y la traducción de PROMPTS.md › 2.1.
- Ningún color en la pieza ni en las luces. El contorno del símbolo no se toca.
- Deja la escena parametrizada (giro, elevación, focal, intensidad de luces) en un bloque de constantes al principio.
```

### 8.6 F3 · Render de las variantes

**Salida.** Cuatro imágenes de prueba fuera del repo: `a-wide`, `a-tall`, `b-wide`, `b-tall`. Primero borradores rápidos (pocas muestras) para validar encuadre; después la versión final de la variante elegida.

| Archivo | Tamaño | Cámara |
|---|---|---|
| `a-wide` | 2400 × 1500 (16:10) | A |
| `a-tall` | 900 × 1125 (4:5), pieza arriba | A, misma escena |
| `b-wide` | 2400 × 1500 | B |
| `b-tall` | 900 × 1125 | B, misma escena |

Se renderiza al doble y se reduce. Sin desenfoque; denoise activado.

### 8.7 F4 · Posproducción

Según PROMPTS.md › 7: fondo a #1E1B22 exacto en los cuatro bordes (≤ 1/255), sin viñeta ni degradado; revisión al 100 % (cantos, artefactos, nada de color en la pieza); AVIF y WebP. Las imágenes de prueba no entran en `public/` hasta F6.

### 8.8 F5 · Página de comparación

**Salida.** Una ruta solo de desarrollo, `/dev/hero-3d` (404 en producción), que pinta el hero real con la imagen y el layout de cada variante: `?v=a` o `?v=b`, y `&lang=es|en`.
**Hecho cuando.** Las dos variantes se ven con el copy real, en los dos idiomas, de 320 a 1920 px, sin tocar la home.

```
Crea /dev/hero-3d (responde 404 en producción, como /design-system) para comparar los encuadres A y B del hero.
- Reutiliza components/home/Hero.tsx: añade props para la imagen (encuadre ancho y vertical) y la variante de layout, sin cambiar lo que pinta la home hoy.
- Layout según HERO-DIRECTION.md › 3: page-container y page-grid de 12 columnas; A con texto en col. 1–5 y pieza en 7–12; B con texto arriba en col. 1–6 y pieza anclada abajo a la derecha. Sin valores arbitrarios.
- Mientras no haya render, usa una imagen de prueba lisa #1E1B22 con un rectángulo neutro donde irá la pieza.
- Copy de lib/translations.ts; idioma por ?lang.
```

### 8.9 F6 · Revisión y elección

Con las dos variantes en la página de comparación:

1. Medición con el MCP de Playwright (el panel del navegador de la app puede no pintar frames): sin desplazamiento horizontal, texto a ≥ `gap-grid` de la pieza desde 1024 px, fondo continuo en la costura, CLS 0, en EN y ES, en 320, 375, 768, 1024, 1280, 1440 y 1920 px.
2. Crítica con `impeccable` (critique) y `design-taste-frontend` de las dos variantes, lado a lado.
3. `design:accessibility-review` y `break-ui` con el peor caso de texto.
4. Elegir A o B y anotarlo en HERO-DIRECTION.md › 9 y › 10.

### 8.10 F7 · Integración

Render final de la variante elegida, imágenes en `public/media/hero/` (sustituyen a `draft-*`), la home con esa variante, fuera la página de comparación, y HERO-DIRECTION.md y DESIGN.md › Pendientes al día. Verificación completa de HERO-DIRECTION.md › 8.

### 8.11 Riesgos

| Riesgo | Mitigación |
|---|---|
| Las pistas finas del símbolo se rompen o se ven frágiles al extruir | Profundidad y bisel proporcionales al grosor de la pista más fina; probar en el borrador |
| El símbolo grande repite el logo de la cabecera | Aceptado en la decisión; la cabecera lo muestra pequeño y en blanco plano |
| La cerámica blanca se quema contra el fondo oscuro | Luz principal ancha y suave; comprobar en el histograma que no hay blancos a 255 en la pieza |
| El panel del navegador no pinta frames | Verificar con Playwright por MCP y con medidas, no a ojo |
| Una skill trae scripts o servicios no deseados | Leer SKILL.md y scripts antes de instalar (F0) |
