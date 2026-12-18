# Dirección del hero: pieza 3D sobre fondo liso

**Estado (2026-12-18): preparación.** Este documento fija el diagnóstico del hero actual, la dirección nueva y las reglas de composición. No cambia código ni produce la imagen final. Manda sobre el hero de la home en lo que dice aquí; en todo lo demás mandan [DESIGN.md](DESIGN.md) y [PRODUCT.md](PRODUCT.md). Los briefs de escena siguen la anatomía de [PROMPTS.md](PROMPTS.md).

## 1. Diagnóstico del hero actual

Medido en el navegador el 2026-12-18 contra `next dev`, a 1024 × 768, sobre `components/home/Hero.tsx` y `public/media/hero/draft-*.webp`.

| Problema | Evidencia |
|---|---|
| **El símbolo del logo está recoloreado** | La imagen es el símbolo de Mindware en lila claro y plata. PRODUCT.md › Brand Commitments: el logo solo va en morado, blanco o negro, sin recolorear. El lila además está fuera de la paleta: no es el amatista #7A3A8E |
| **Dos masas moradas compiten** | El morado ocupa ~8 % de los píxeles, pero en una sola masa saturada en el centro óptico. Con el botón morado son dos puntos fuertes del mismo color: ninguno señala |
| **El fondo no es liso** | Pistas de circuito por todo el encuadre. En los bordes, la luminancia varía con una desviación de 10,9 niveles en el ancho y 7,5 en el vertical; un fondo liso daría 0 |
| **El texto cae sobre la imagen** | Bajo el titular y la línea de apoyo, el ~8 % de los píxeles de fondo deja el texto gris por debajo de 4,5:1; donde una pista cruza una letra, el contraste baja a 1:1 |
| **La maquetación no sigue la rejilla** | El texto se alinea con `px-gutter`, no con `page-container` ni `page-grid`. Anchos y encuadre con valores arbitrarios (`lg:max-w-[34%]`, `lg:min-w-104`, `max-w-124`, `lg:object-[62%_45%]`): el texto se apoya en la imagen en vez de en un espacio negativo previsto |
| **El símbolo se repite** | Logo en la cabecera y el mismo símbolo, gigante, en el hero |

Lo que sí funciona y se conserva: el tramo `.dark` compartido por cabecera y hero, el copy (titular en dos tonos, línea de apoyo, una sola acción), el botón `secondary` `lg`, los objetivos táctiles de 44 px de la cabecera y del menú móvil, y el menú flotante con `bg-card` y `shadow-overlay`.

## 2. Dirección nueva

- **Una pieza 3D escultórica, estática**, con acabado de estudio: proporción cuidada, materiales refinados, cantos biselados y grano fino. Una sola pieza; nada flotando a su alrededor.
- **Fondo liso y estático**, del mismo color que la sección y horneado en la imagen, para que no se vea la costura. Sin pistas, partículas, viñetas, degradados ni texturas.
- **Tono oscuro por defecto**: tramo `.dark`, fondo #1E1B22 (el `background` oscuro), continuidad con lo que ya está construido. La versión clara (papel #F5F4F7, `bg-muted`) sigue las mismas reglas y queda como alternativa.
- **El morado es acento y nada más.** Va en el botón de la llamada. La pieza no lleva morado (concepto 1) o lleva un solo elemento amatista de como mucho el 10 % de la superficie visible (concepto 2). Nunca en el fondo, la luz ni los reflejos.
- **El mensaje no cambia**: «Ingeniería de software, de principio a fin.» / «Software engineering, end to end.», la línea de apoyo y la acción «Agendar una llamada».

### 2.1 Concepto de la pieza (decisión pendiente)

| | Concepto 1: el símbolo en un solo material (recomendado) | Concepto 2: objeto de ingeniería abstracto |
|---|---|---|
| Qué es | El símbolo de Mindware tallado como escultura, extruido con su contorno exacto | Una retícula de nodos esféricos unidos por varillas: eco de los nodos del logo sin ser el logo |
| Material | Cerámica blanca satinada sobre oscuro, o grafito granallado sobre claro. Un solo material | Grafito granallado y cerámica blanca, con un solo nodo en aluminio anodizado amatista |
| Morado | Solo el botón | Un nodo (≤ 10 %) y el botón |
| Marca | Cumple la regla del logo: blanco o negro, sin recolorear, sin estirar ni recortar | No toca el logo |
| Riesgo | Repite el logo de la cabecera, a otra escala | Menos reconocible como Mindware |

Por qué el 1: conserva lo reconocible del borrador actual, corrige su fallo de marca y deja el morado en un único punto, la acción. Es la versión más limpia del sistema de color.

## 3. Reglas de composición

### 3.1 Rejilla y espacio

- **Contenedor y rejilla:** cabecera y hero dentro de `page-container`; desde `lg`, `page-grid` de 12 columnas. Logo y texto empiezan en la misma línea vertical.
- **Variante A (por defecto):** texto en las columnas 1–5; la 6 vacía, como aire mínimo; pieza en las 7–12. El texto nunca va encima de la pieza.
- **Pieza:** como mucho el 45 % del ancho del encuadre, con su centro hacia el 70 % del ancho, centrada en la altura útil bajo la cabecera. Sombra de contacto corta y suave; nada de sombras largas.
- **Alto:** `min-h-svh`; desde `lg`, la altura de la ventana con un mínimo, como hoy.
- **Móvil (< 1024 px):** encuadre vertical 4:5 con la pieza arriba (unos 45–50 svh) y el texto debajo, en una columna. Botón a todo el ancho por debajo de 640 px.
- **Sin valores arbitrarios** de ancho ni de encuadre: columnas de la rejilla, `max-w-text` y los tokens de espaciado.

### 3.2 Jerarquía tipográfica

| Elemento | Especificación |
|---|---|
| Titular (`h1`) | `text-display`, dos bloques: `hero.headline` en `foreground` y `hero.headlineRest` en `muted-foreground`. Sin morado |
| Línea de apoyo | `text-lead` en `muted-foreground`, `max-w-text`, 24 px bajo el titular |
| Acción | `Button` `secondary` `lg` con flecha final (`data-icon="inline-end"`), 32 px bajo la línea de apoyo |
| Cabecera | Logo blanco a la izquierda; navegación en `text-label` y `muted-foreground`, que pasa a `foreground` en hover; menú en móvil |

Sin antetítulos, etiquetas ni cifras. Con el texto sobre fondo liso, los contrastes son los de DESIGN.md para el tramo oscuro: `foreground` 16,3:1, `muted-foreground` 9,5:1 y blanco sobre `secondary` 5,2:1.

### 3.3 Movimiento

Entrada de la imagen y del texto solo con opacidad, una vez, en 500 ms con `ease-out`; con `prefers-reduced-motion`, todo visible desde la primera pintura. Sin parallax, sin rotación continua y sin seguir al cursor: la pieza es estática.

## 4. Variantes de encuadre

Todas salen de una misma escena; solo cambian cámara y posición. Las tres se renderizan en 16:10 (2400 × 1500) y 4:5 (900 × 1125).

| Variante | Composición | Cámara | Luz | Cuándo |
|---|---|---|---|---|
| **A · Lateral** (por defecto) | Texto en col. 1–5, pieza en col. 7–12, centrada en altura | Tres cuartos, 30–35° de giro, 10–15° de elevación, 90–100 mm, todo en foco | Luz principal grande y lateral desde el lado del texto; relleno muy débil al otro lado; recorte fino detrás para separar la pieza del fondo oscuro | Siempre que no haya un motivo para otra |
| **B · Anclada abajo** | Pieza a la derecha, cortada por el borde inferior; texto arriba, col. 1–6 | Más baja (5–8° de elevación), 85 mm | Igual que A; la base se funde con el fondo, sin sombra visible | Si la pieza pide más tamaño |
| **C · Centrada editorial** | Pieza pequeña arriba al centro (col. 4–9), titular centrado debajo | Frontal, 0–10° de giro, 100 mm | Cenital suave con recorte trasero | Solo con titulares cortos: el español, más largo, la desequilibra |

Boceto de las tres en la conversación del 2026-12-18; se repite en `/design-system` o en una página de desarrollo cuando haya render.

## 5. Briefs de escena

Anatomía, lista fija de lo que no puede aparecer y traducción a Blender o three.js: PROMPTS.md, secciones 2 y 2.1.

**Concepto 1, variante A, oscuro:**

```
Low-key studio product photograph of the Mindware symbol carved as a single solid sculpture: two rounded brain lobes above a fan of thin traces that end in small round nodes, extruded with its exact outline to a depth of about 12 percent of its width, all in satin white ceramic with fine bevels and a subtle tactile grain. One material only, no color. The sculpture sits on the right half of the frame, centered vertically, occupying at most 45 percent of the frame width; the left half is completely empty. Seamless deep charcoal backdrop, flat and uniform, no texture, no floor line. A large soft key light from the left side, a very faint fill from the right, a thin rim light from behind separating the edges from the background, a short soft contact shadow. Three-quarter view, 30 degrees of rotation, 12 degrees of elevation, 100mm lens, f/11, everything in focus. Calm, precise, premium.
Avoid: [lista fija de PROMPTS.md], circuit traces on the background, purple, violet, colored light.
Frame: 16:10 → 2400 × 1500, and 4:5 → 900 × 1125 from the same scene.
```

**Concepto 2, variante A, oscuro:**

```
Low-key studio product photograph of a precise three-dimensional lattice of small spherical nodes joined by thin rods on a regular grid, made of bead-blasted graphite aluminum and satin white ceramic, with one single node in deep amethyst violet anodized aluminum as the only accent. The object sits on the right half of the frame, centered vertically, occupying at most 45 percent of the frame width; the left half is completely empty. Seamless deep charcoal backdrop, flat and uniform. Large soft key light from the left, faint fill from the right, thin rim light from behind, short soft contact shadow. Three-quarter view, 100mm lens, f/11, everything in focus. Calm, precise, premium.
Avoid: [lista fija de PROMPTS.md], more than one violet element, colored light.
Frame: 16:10 → 2400 × 1500, and 4:5 → 900 × 1125 from the same scene.
```

El contorno del concepto 1 se saca del logo vectorial o del PNG de `public/images/logos/`, sin redibujarlo.

## 6. Componentes cercanos

Revisados el 2026-12-18 contra DESIGN.md:

| Elemento | Estado |
|---|---|
| `Button` `secondary` `lg` | Correcto: 52 px, blanco sobre `plum-450` a 5,2:1 en oscuro, foco de 2 px |
| Botón del menú (`ghost`, `icon`) | Correcto: 44 px, `aria-expanded` y `aria-controls` |
| Enlaces de navegación | Correctos en tamaño (44 px) y color; son de relleno (`nav.placeholders`) y no enlazan a nada |
| Menú móvil | Correcto: flota, así que lleva `shadow-overlay` |
| Logo | Correcto: blanco sobre oscuro |
| Maquetación del texto | Por corregir al ejecutar: pasar a `page-container` y `page-grid` y quitar los valores arbitrarios (sección 3.1) |

## 7. Producción y skills por fase

Coste cero: render propio con Blender (Cycles) o three.js/R3F; nada de servicios de pago.

| Fase | Qué se hace | Skill |
|---|---|---|
| Dirección | Elegir concepto, tono y variante; crítica de la propuesta | `impeccable` (critique), `design-taste-frontend`, `frontend-design` |
| Escena | Modelado, materiales y luz según la sección 5 | `blender-production`; si la escena va en three.js, `threejs-react-three-fiber`, `r3f-best-practices` y `threejs-shaders` |
| Posproducción | Fondo exacto, comprobar el acento, AVIF y WebP (PROMPTS.md › 7) | `blender-production` (revisión de la salida real) |
| Maquetación | Rejilla, jerarquía y encuadres de la sección 3 | `impeccable` (polish), `emil-design-eng` |
| Movimiento | Entrada solo con opacidad | `animate` |
| Verificación | Peor caso de texto, accesibilidad, saltos de carga | `break-ui`, `design:accessibility-review`, `fix-layout-shift` |

## 8. Criterios de aceptación

- La pieza se entiende como un objeto fabricado, no como una ilustración, y no hay nada más en el encuadre.
- El fondo es liso: los cuatro bordes difieren del color de la sección en 1/255 como máximo.
- El morado solo está en el botón (concepto 1), o en el botón y un elemento de como mucho el 10 % (concepto 2).
- Si es el símbolo, es exacto: contorno del logo, en blanco o negro, sin deformar ni recortar.
- El texto no toca la pieza en ningún ancho desde 1024 px, con al menos `gap-grid` de aire, y está alineado a la rejilla.
- Contraste AA en todo el texto, sin depender de la imagen.
- Sin desplazamiento horizontal de 320 a 1920 px, en EN y ES; CLS 0.

## 9. Decisiones pendientes

1. ~~Concepto~~: **decidido el 2026-12-18, concepto 1** (el símbolo en un solo material, cerámica blanca sobre oscuro).
2. Tono: oscuro (por defecto) o claro.
3. Variante de encuadre: se prueban A y B con el layout real antes de elegir; C queda fuera. Plan en [PROMPTS.md](PROMPTS.md) › 8.

## 10. Registro

| Fecha | Qué se hizo |
|---|---|
| 2026-12-18 | Diagnóstico medido del hero actual, dirección nueva, reglas de composición, variantes de encuadre, briefs de escena y revisión de componentes. Sin cambios de código ni imagen final |
| 2026-12-18 | Elegido el concepto 1. Se probarán las variantes A y B. Plan por fases (skills, símbolo vectorial, escena, render, comparación, elección e integración) en PROMPTS.md › 8. Sin ejecutar |
