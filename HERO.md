# Hero de la home: contrato de ejecución

**Estado (2026-12-17): aprobado por el equipo y sin ejecutar.** El hero que hoy está en `components/home/Hero.tsx` es el anterior (dos piezas encajadas, titular «Software a la medida»). Este documento contiene todo lo necesario para rehacerlo: quien lo ejecute no necesita otra conversación ni otro prompt.

**Precedencia.** Las decisiones de la sección 1 están aprobadas y mandan sobre lo que todavía digan [DESIGN.md](DESIGN.md), [PRODUCT.md](PRODUCT.md) y [AGENTS.md](AGENTS.md) en esos puntos concretos. Actualizar esos tres archivos es parte del trabajo (sección 6). En todo lo demás siguen mandando ellos.

## 1. Decisiones aprobadas (2026-12-17)

| Tema | Decisión |
|---|---|
| Posicionamiento | El sitio vende ingeniería de software y todo lo que la rodea (producto, integraciones, cloud, datos e IA). Deja de presentarse como «software a la medida» |
| Descriptor de marca | «estudio de ingeniería de software» / «software engineering studio» |
| Titular | «Ingeniería de software, de principio a fin.» / «Software engineering, end to end.» |
| Formato | Una sola imagen a pantalla completa, muy poco texto, estática |
| Imagen | Un objeto de ingeniería: despiece por capas (sección 4). Nada que sugiera encaje, puzle ni piezas hechas a medida |
| Morado | Sigue siendo el color secundario, pero tiene que notarse. En el hero entra por dos sitios: una placa entera del objeto y la segunda línea del titular, en el morado exacto del logo (`plum-700`, #522566) con un rol nuevo `brand` |
| Acción | Una sola: agendar la llamada. Botón de tinta |
| Idioma | Esta versión no lleva botón de idioma. El idioma se elige por la URL (sección 5.1). Es provisional: en la app final no funcionará así |

## 2. Brief

- **Para quién y en qué momento.** Quien decide la compra de software en su empresa, comparando estudios en pestañas vecinas, en portátil o en el móvil.
- **Qué tiene que pasar.** En cinco segundos entiende que Mindware Labs es un estudio de ingeniería serio y encuentra una sola acción. La única prueba que el hero puede mostrar hoy es que la llamada la atiende un fundador.
- **Tesis.** La imagen es el hero: un objeto de ingeniería fotografiado como producto, que se lee como un sistema construido con cuidado. El texto ocupa un solo eje y nunca compite con el objeto.
- **Fuera de alcance.** Navegación completa, secciones siguientes, pie de página, vídeo y movimiento continuo.
- **Qué lo estropearía aunque quede pulido.** Que parezca una plantilla de agencia, que el objeto vuelva a decir «a medida», que el morado pase de acento a fondo, o que haya más de una acción.

## 3. Copy exacto

Todo en `lib/translations.ts`, en los dos idiomas. ` ` es un espacio de no separación: evita que «de», «a» y «to» queden solos al final de una línea.

| Clave | ES | EN |
|---|---|---|
| `hero.headline` | `Ingeniería de software,` | `Software engineering,` |
| `hero.headlineRest` | `de principio a fin.` | `end to end.` |
| `hero.founder` | `Hablas con un fundador` (sin cambio) | `You talk to a founder` (sin cambio) |
| `hero.cta` | `Agendar una llamada` (sin cambio) | `Book a discovery call` (sin cambio) |

- **Presupuesto de texto:** 14 palabras en total en cada idioma (antes eran 11). No se añade nada más al hero.
- **`hero.lead`** no se pinta. Todavía describe software hecho alrededor de los procesos del cliente: se reescribe con el nuevo posicionamiento o se elimina si nada lo usa.

## 4. Imagen

### 4.1 Dirección visual

- **Fondo.** Neutro, claro y continuo, sin línea de horizonte ni viñeta. En el archivo final es exactamente el `muted` de la sección (#F5F4F7), para que la imagen no tenga bordes visibles.
- **Composición.** Un único objeto escultórico, centrado y en equilibrio. Ocupa como mucho el 40 % central del ancho del encuadre y deja limpio el resto para el texto.
- **Materiales.** Táctiles y sobrios. Grano fino visible, cantos biselados y ninguna superficie de plástico liso. El hero anterior fallaba justo aquí: caras con degradado liso, blanco sin textura y aristas duras.
- **Luz.** De estudio y suave: una fuente grande cenital y un relleno leve desde la izquierda. Sombras de contacto blandas, sin brillos duros.
- **Fundido.** La base del objeto se disuelve en el fondo en el 18–22 % inferior del encuadre, horneado en la imagen.
- **Sin ruido.** Sin texto, logotipos, personas, cables, placas de circuito, neón, partículas ni fondos de color.

### 4.2 El objeto: despiece por capas

Cinco placas cuadradas de un mismo sistema, apiladas en vertical y separadas por un hueco de aire, como un plano de despiece. Se leen como las capas de un sistema, no como un servicio concreto.

| Aspecto | Especificación |
|---|---|
| Planta | Cuadrada. Todas las placas iguales y alineadas en un mismo eje vertical |
| Grosor y hueco | Grosor de cada placa ≈ 16 % del lado; hueco entre placas ≈ 7 % del lado. El conjunto queda casi cúbico |
| Cantos | Bisel en todas las aristas (≈ 1,5 % del lado) y esquinas redondeadas (radio ≈ 4 % del lado) |
| Pasadores | Cuatro cilindros finos (diámetro ≈ 2,5 % del lado), uno por esquina, visibles en los huecos. Son el eco de los nodos circulares del logo |
| Orden, de arriba abajo | 1 tinta · 2 blanco · 3 vidrio · 4 amatista · 5 tinta |
| Tinta | Aluminio granallado mate, cercano a #1E1B22. Rugosidad media-alta y grano fino por relieve |
| Blanco | Cerámica satinada. Rugosidad baja-media y una textura mínima para que no quede plano |
| Vidrio | Esmerilado, translúcido, con grosor real: deja adivinar los pasadores |
| Amatista | Aluminio anodizado satinado. En los medios tonos iluminados debe caer cerca de #7A3A8E. Es una placa entera, en torno al 15–20 % de la superficie visible |
| Cámara | Tres cuartos (≈ 35° de giro), elevación ligera (12–15°), focal larga (85–100 mm), todo en foco |

Margen de quien ejecuta: proporciones, giro y elevación se pueden ajustar un poco si la imagen mejora. No se cambia el concepto, el orden de materiales ni la cantidad de morado.

### 4.3 Ruta sin coste: render propio (por defecto)

La imagen actual se renderizó fuera del repo con Blender (Cycles), con el fondo #F5F4F7 y el fundido inferior ya horneados, y la costura con la sección quedó en 1/255. Se repite ese mismo flujo con la escena de 4.2. El prototipo de `app/dev/hero-render/_scene/` es del concepto anterior («A la medida») y no se reutiliza.

### 4.4 Ruta con Midjourney (solo si ya hay suscripción)

Midjourney es de pago y no tiene plan gratuito; la regla del proyecto es coste cero, así que esta ruta solo vale si la suscripción ya existe. En este entorno no hay skill ni conector de Midjourney: el prompt se pega a mano. Los generadores de Figma y Canva que sí están conectados consumen créditos y no se usan.

```
Studio product photograph of an abstract precision-engineered object: five square plates stacked vertically with narrow even air gaps between them, like an exploded view of a single assembly, perfectly aligned on one shared vertical axis. From top to bottom the plates are bead-blasted matte charcoal aluminum, satin white ceramic, frosted glass, deep amethyst violet anodized aluminum, and matte charcoal aluminum. Softly rounded corners, fine machined chamfers, subtle tactile surface grain, thin cylindrical alignment pins at the four corners visible in the gaps. The object is centered and occupies the middle third of the frame, with wide empty space on the left and on the right. Seamless pale cool-gray studio backdrop with no horizon line; the base of the object fades softly into the backdrop. One large overhead softbox with gentle fill from the left, soft contact shadows, no hard specular highlights. Three-quarter view from slightly above, medium format camera, 100mm lens, f/11, everything in sharp focus. Calm, minimal, high-end industrial design editorial. --ar 16:10 --style raw --stylize 60 --chaos 4 --no text, letters, numbers, logo, people, hands, cables, circuit board, neon, glow, colored background, vignette
```

- `--ar 16:10` es el encuadre ancho (2400 × 1500). `--style raw` y `--stylize 60` hacen que obedezca la descripción. `--chaos 4` da poca variación; se sube a 15 solo para explorar. No lleva `--v`: usa la versión por defecto de la cuenta, y si un parámetro no se acepta, se quita.
- El encuadre vertical no se genera con otro prompt, porque saldría otro objeto. Se saca de la imagen ancha elegida con el editor de Midjourney, cambiando la relación de aspecto a 4:5.
- Se amplía con el escalado sutil, no con el creativo.
- La salida necesita posproducción: llevar el fondo a #F5F4F7 exacto, hornear el fundido y corregir el tono de la placa amatista.

### 4.5 Entrega

| Archivo | Tamaño | Peso de referencia |
|---|---|---|
| `public/media/hero/hero-wide.avif` y `.webp` | 2400 × 1500 | 215 KB (el actual) |
| `public/media/hero/hero-tall.avif` y `.webp` | 900 × 1125 | 102 KB (el actual) |

Se sustituyen los cuatro archivos con los mismos nombres. Los dos encuadres muestran el mismo objeto.

### 4.6 Criterios de aceptación de la imagen

Pasa solo si cumple todos:

- Se entiende como un objeto fabricado, no como un render ni como una ilustración.
- Una placa amatista clara y completa; el resto, tinta, blanco y vidrio.
- No sugiere encaje, puzle ni piezas a medida.
- El fondo es #F5F4F7 en los cuatro bordes (diferencia máxima de 1/255), sin horizonte ni viñeta.
- El objeto cabe en el 40 % central del ancho.
- No hay texto, marcas ni cantos deformes al 100 % de zoom.

## 5. Maquetación y jerarquía

Se conserva la arquitectura del hero actual: sección en `bg-muted`, `<picture>` decorativo (`alt=""`) con AVIF y WebP en dos encuadres, texto en un eje a media altura y entrada solo de opacidad, una vez, con `prefers-reduced-motion` respetado.

| Elemento | Especificación |
|---|---|
| Cabecera | `SiteHeader` solo con el logo morado, a la izquierda. Sin botón de idioma y sin botón de acción |
| Imagen | Anclada abajo y centrada. Desde `lg` ocupa todo el alto del hero; en móvil va arriba, antes del texto |
| Titular (`h1`) | `text-display`, a la izquierda. Primer tramo (`hero.headline`) en `text-foreground`; segundo (`hero.headlineRest`) en `text-brand`. Cada tramo es un bloque |
| Frase de prueba | `text-body` en `text-foreground` |
| Acción | Un solo `Button` `default` (tinta), tamaño `lg`, a la derecha. En móvil, a todo el ancho |
| Eje | Titular a la izquierda, frase y botón a la derecha, alineados a media altura. El objeto queda entre los dos |

**El titular nuevo es más largo que el anterior.** En una sola línea mediría cerca de medio ancho de pantalla y pisaría el objeto. Por eso va en una columna estrecha, de hasta un 30 % del ancho, y parte en cuatro líneas en español («Ingeniería / de software, / de principio / a fin.») y en tres en inglés («Software / engineering, / end to end.»). Estas medidas son objetivos: se comprueban en el navegador, no están verificadas.

**Por ancho:**

- **≥ 1280 px.** Objeto a toda la altura útil. Texto sobre fondo limpio a ambos lados.
- **1024–1279 px.** El objeto no puede encogerse como hoy, que se queda en el 39–45 % del ancho y deja unos 250 px vacíos arriba a 1024×768 (`lg:h-[min(100%,44vw)]` en `Hero.tsx`). El objeto nuevo es más compacto, así que la imagen debe poder ir a toda la altura.
- **< 1024 px.** Encuadre vertical arriba y texto debajo, en una columna. Hoy, a 768×1024 y 375×812, la sección termina antes que la ventana y queda una franja blanca; se cierra con la siguiente sección o con un alto mínimo.

**Margen de quien ejecuta:** se puede desplazar el objeto unos puntos a la derecha y ajustar el ancho de la columna del titular. No se cambia el rol tipográfico, no se añade texto y no se añade una segunda acción.

### 5.1 Idioma por la URL (provisional)

Decisión del equipo (2026-12-17): en esta versión del hero no hay botón de idioma en la página; el idioma se pone por la URL. Es un mecanismo provisional, porque en la app final el idioma no se elegirá así.

**Qué se quita.** El botón de idioma de `components/site/SiteHeader.tsx` y su auxiliar `StableLabel`, si no queda otro uso. La cabecera se queda solo con el logo.

**Qué se conserva.** `LangProvider`, `useLang`, `setLang`, la cookie de preferencia y las claves `nav.switchLang` de `lib/translations.ts`. La app final los necesitará para su propio selector.

**Cómo se elige el idioma.**

| Regla | Detalle |
|---|---|
| Parámetro | `?lang=es` o `?lang=en`. Ejemplos: `/?lang=es`, `/?lang=en` |
| Precedencia | URL, después la cookie de preferencia y, si no hay, el idioma del navegador (`Accept-Language`) |
| Valor no válido o ausente | Se ignora y se aplica el resto de la precedencia, como hoy |
| Cookie | El parámetro no escribe la cookie: decide solo esa carga. Así un enlace de prueba no cambia la preferencia de nadie |
| Desde el servidor | El idioma de la URL tiene que llegar ya resuelto al HTML inicial: `<html lang>` y el texto correctos en la primera pintura, sin parpadeo de un idioma a otro |

**Nota técnica, sin verificar.** Hoy el idioma se resuelve en `app/layout.tsx` con `resolveLang` (`lib/detect-lang.ts`) a partir de la cookie y de `Accept-Language`. Un layout no recibe los parámetros de la URL, así que el valor tiene que llegarle por otro camino; lo más probable es un `proxy.ts` que lea `?lang` y lo pase como cabecera de la petición. Antes de escribirlo hay que leer la guía correspondiente en `node_modules/next/dist/docs/`, como manda AGENTS.md.

**Límites, por ser provisional.** No se construye nada encima de este mecanismo: ni navegación, ni enlaces internos que arrastren `?lang`, ni `hreflang`, ni rutas por idioma. Cuando llegue el selector de la app final, esto se retira.

## 6. Cambios de regla y de documentación

Se hacen en el mismo trabajo que el código, no después.

### 6.1 Rol nuevo `brand`

| Archivo | Cambio |
|---|---|
| `app/globals.css` | `--color-brand: var(--brand);` junto a `--color-accent` (línea ~179). `--brand: var(--color-plum-700);` en claro (junto a `--accent`, línea ~232) y `--brand: var(--color-plum-200);` en `.dark` (línea ~293) |
| `lib/utils.ts` | Añadirlo a la lista de tailwind-merge solo si esa lista incluye colores |
| `DESIGN.md` | Sección Secondary, Tramos oscuros, tabla de contraste y frontmatter |
| `.impeccable/design.json` | Añadir `brand` junto a `accent` |
| `app/design-system/page.tsx` | Añadir la muestra del rol |

Contraste calculado (WCAG 2.2): en claro, 11,6:1 sobre `background` y `card` y 10,6:1 sobre `muted`. En oscuro, 9,7:1 sobre `background` y 7,8:1 sobre `card` y `muted`.

### 6.2 Regla de la frase de acento

Se permite una frase en `text-brand` por página, solo dentro del `h1` en `text-display`. Sigue prohibido el morado en párrafos, fondos de sección y botón principal. Va en `DESIGN.md` (La regla del secundario, Do's and Don'ts) y en `AGENTS.md` (regla 1).

### 6.3 Posicionamiento

`PRODUCT.md`: Users («un sistema hecho a medida»), Product Purpose («estudio de software a medida»), Positioning y Brand Commitments (el descriptor). `DESIGN.md`: la frase del Overview que habla de «quien decide comprar software a medida».

### 6.4 Idioma

`PRODUCT.md` (Users): hoy dice que el idioma inicial lo decide la cookie y, si no existe, el navegador; se añade que en esta versión la URL va primero y que es provisional. `DESIGN.md` (Pendientes): la cabecera ya no es «logo e idioma», es solo el logo.

## 7. El mismo cambio fuera del hero

La decisión de posicionamiento alcanza a estos textos. Se cambian en el mismo trabajo o se dejan anotados como tarea siguiente, pero no se olvidan:

| Dónde | Qué dice hoy |
|---|---|
| `app/layout.tsx` (líneas ~30–111) | Descripción, títulos y palabras clave con «custom software» y «desarrollo de software a medida» |
| `app/manifest.ts` (línea ~8) | «Custom software studio…» |
| `app/opengraph-image.tsx` (líneas ~5 y ~47) | «Custom Software Development» |
| `lib/translations.ts` (líneas ~178 y ~351) | `tagline`: «Custom Software Studio · Latin America» / «Estudio de Software a Medida · Latinoamérica» |

El servicio «Desarrollo de Software a Medida» de la lista de servicios (`lib/translations.ts`, líneas ~49 y ~222) se queda: es uno de los seis servicios, ya no el posicionamiento.

## 8. Orden de ejecución

1. Leer `AGENTS.md`, `DESIGN.md`, `PRODUCT.md` y este archivo.
2. Producir la imagen (4.2 a 4.6) y sustituir los cuatro archivos de `public/media/hero/`.
3. Añadir el rol `brand` y actualizar la documentación (sección 6).
4. Cambiar el copy (sección 3) y, si entra en el alcance, los textos de la sección 7.
5. Ajustar `components/home/Hero.tsx` y `components/home/hero.module.css` (sección 5).
6. Quitar el botón de idioma de la cabecera y resolver el idioma por la URL (sección 5.1).
7. Verificar (sección 9) y anotar el resultado en la sección 11.

## 9. Verificación

- Los dos idiomas en 7 anchos, entre ellos 375×812, 768×1024, 1024×768, 1280 y 1440: el titular y el botón caen sobre fondo limpio y no pisan el objeto.
- Costura de la imagen con la sección: 1/255 como máximo.
- Contraste de los pares del hero y del rol `brand`, medido en el navegador.
- Idioma por URL: `/?lang=es` y `/?lang=en` entregan el HTML inicial en ese idioma (`<html lang>` y texto), sin parpadeo; un valor no válido cae en la cookie o en el navegador; el parámetro no escribe la cookie. No queda ningún botón de idioma en la página.
- Foco visible. Movimiento reducido respetado.
- Fuentes autoalojadas, sin peticiones a Google. Pesos de imagen dentro de la referencia de 4.5.
- `/design-system` en claro y en oscuro con el rol nuevo.
- `npm run lint`, `npx tsc --noEmit` y `npm run build`.

## 10. Entorno y límites

- Rama `redesign`, con muchos cambios sin commit. No se usa worktree. No se hace commit sin preguntar.
- Coste cero: ni créditos, ni suscripciones nuevas, ni licencias.
- Suele haber un `next dev` en el puerto 3000 y un `next start` en el 3100 que no son de quien ejecuta: no se paran, y no se reconstruye `.next` mientras el 3100 esté corriendo.
- El MCP de Playwright crea `.playwright-mcp/` en la raíz: se borra al terminar y las capturas se guardan fuera del repo.
- No se publican cifras, testimonios ni clientes sin verificar (PRODUCT.md › Evidence on Hand).

## 11. Registro

| Fecha | Qué se hizo | Resultado |
|---|---|---|
| 2026-12-17 | Brief, especificación y prompt aprobados | Sin ejecutar |
| 2026-12-17 | Decidido: sin botón de idioma; idioma por la URL, provisional | Sin ejecutar |
