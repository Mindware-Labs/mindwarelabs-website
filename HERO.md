# Hero de la home: contrato de ejecución

**Estado (2026-12-18): ejecutado y verificado con Playwright, sin commit.** `components/home/Hero.tsx` pinta ya el hero de este documento. El resultado de cada bloque de la verificación, con sus cifras, está en la sección 11. Este documento sigue conteniendo todo lo necesario para rehacerlo: quien lo ejecute no necesita otra conversación ni otro prompt.
**Precedencia.** Las decisiones de la sección 1 están aprobadas y mandan sobre lo que todavía digan [DESIGN.md](DESIGN.md), [PRODUCT.md](PRODUCT.md) y [AGENTS.md](AGENTS.md) en esos puntos concretos. Actualizar esos tres archivos es parte del trabajo (sección 6). En todo lo demás siguen mandando ellos.

## 1. Decisiones aprobadas (2026-12-17)

| Tema | Decisión |
|---|---|
| Posicionamiento | El sitio vende ingeniería de software y todo lo que la rodea (producto, integraciones, cloud, datos e IA). Deja de presentarse como «software a la medida» |
| Descriptor de marca | «estudio de ingeniería de software» / «software engineering studio» |
| Titular | «Ingeniería de software, de principio a fin.» / «Software engineering, end to end.» |
| Formato | Una sola imagen a pantalla completa, muy poco texto, estática |
| Imagen | Un objeto de ingeniería: despiece por capas (sección 4). Nada que sugiera encaje, puzle ni piezas hechas a medida |
| Morado | Es el acento del hero y va solo en dos puntos: una placa entera del objeto y el botón (sección 1.1). El titular no lleva morado |
| Acción | Una sola: agendar la llamada. Botón morado sólido (`Button` `secondary`) |
| Idioma | Esta versión no lleva botón de idioma. El idioma se elige por la URL (sección 5.1). Es provisional: en la app final no funcionará así |

### 1.1 Sistema de tres colores (2026-12-17)

El hero se construye con tres colores y nada más: uno de fondo, uno de estructura y un solo acento. El acento señala porque todo lo demás es neutro; si aparece en muchos sitios, deja de señalar.

| Papel | Color | Rol en el sistema | Peso aproximado | Dónde va |
|---|---|---|---|---|
| Fondo | Papel #F5F4F7 | `muted` (`ink-50`) | 60 % | Fondo de la sección y de la imagen |
| Estructura | Tinta #1E1B22 | `foreground` (`ink-900`) | 30 % | Titular, frase de prueba y placas oscuras del objeto |
| Acento | Amatista #7A3A8E | `secondary` / `accent` (`plum-500`) | 10 % | Solo dos puntos del hero (ver abajo) |

No cuentan como colores: el blanco (placa de cerámica y texto sobre el acento) y el gris #5B5563 (`muted-foreground`), que son tonos del papel y de la tinta. El logo usa el tono oscuro del mismo morado (#522566), que es también el hover del acento.

Contraste calculado (WCAG 2.2): blanco sobre amatista, 7,4:1; amatista sobre el papel, 6,8:1; blanco sobre el hover #522566, 11,6:1; tinta sobre el papel, 15,5:1; gris sobre el papel (segunda línea del titular), 6,6:1.

**Dónde va el acento (decidido el 2026-12-17).** En dos puntos y en ninguno más: la placa amatista del objeto y el botón de la llamada. El acento tiene que estar en la acción: así el ojo va del objeto al botón por el mismo color.

- **Titular:** primera línea en tinta y segunda en gris (`text-muted-foreground`), como en el hero actual. Sin morado.
- **Botón:** `Button` `secondary` (morado sólido, texto blanco), tamaño `lg`.
- **Descartado:** la segunda línea del titular en el morado del logo y el rol nuevo `brand`. Se aprobaron antes y esta decisión los sustituye; no se crea ningún token.

## 2. Brief

- **Para quién y en qué momento.** Quien decide la compra de software en su empresa, comparando estudios en pestañas vecinas, en portátil o en el móvil.
- **Qué tiene que pasar.** En cinco segundos entiende que Mindware Labs es un estudio de ingeniería serio y encuentra una sola acción. La única prueba que el hero puede mostrar hoy es que la llamada la atiende un fundador.
- **Tesis.** La imagen es el hero: un objeto de ingeniería fotografiado como producto, que se lee como un sistema construido con cuidado. El texto ocupa un solo eje y nunca compite con el objeto.
- **Fuera de alcance.** Navegación completa, secciones siguientes, pie de página, vídeo y movimiento continuo.
- **Qué lo estropearía aunque quede pulido.** Que parezca una plantilla de agencia, que el objeto vuelva a decir «a medida», que el morado pase de acento a fondo, o que haya más de una acción.

## 3. Copy exacto

Todo en `lib/translations.ts`, en los dos idiomas. `\u00A0` es un espacio de no separación, escrito como escape igual que en ese archivo: evita que «de», «a» y «to» queden solos al final de una línea.

| Clave | ES | EN |
|---|---|---|
| `hero.headline` | `Ingeniería de\u00A0software,` | `Software engineering,` |
| `hero.headlineRest` | `de\u00A0principio a\u00A0fin.` | `end to\u00A0end.` |
| `hero.founder` | `Hablas con un fundador` (sin cambio) | `You talk to a founder` (sin cambio) |
| `hero.cta` | `Agendar una llamada` (sin cambio) | `Book a discovery call` (sin cambio) |

- **Presupuesto de texto:** 14 palabras en total en cada idioma (antes eran 11). No se añade nada más al hero.
- **`hero.lead`** no se pinta. Todavía describe software hecho alrededor de los procesos del cliente: se reescribe con el nuevo posicionamiento. No se puede eliminar sin más: `app/design-system/page.tsx` (línea ~111) lo usa como texto de muestra del rol `text-lead`.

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
| Titular (`h1`) | `text-display`, a la izquierda. Primer tramo (`hero.headline`) en `text-foreground`; segundo (`hero.headlineRest`) en `text-muted-foreground`. Cada tramo es un bloque |
| Frase de prueba | `text-body` en `text-foreground` |
| Acción | Un solo `Button` `secondary` (morado sólido), tamaño `lg`, a la derecha. En móvil, a todo el ancho |
| Eje | Titular a la izquierda, frase y botón a la derecha, alineados a media altura. El objeto queda entre los dos |

**El titular nuevo es más largo que el anterior.** En una sola línea mediría cerca de medio ancho de pantalla y pisaría el objeto. Por eso va en una columna estrecha, de hasta un 30 % del ancho, y parte en cuatro líneas en español («Ingeniería / de software, / de principio / a fin.») y en tres en inglés («Software / engineering, / end to end.»). Estas medidas eran objetivos; se verificaron en el navegador el 2026-12-18 (sección 11).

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

**Nota técnica (implementada el 2026-12-18).** Un layout no recibe los parámetros de la URL, así que `proxy.ts` lee `?lang` y lo pasa en la cabecera interna de la petición `x-mwl-lang`. Antes la borra de cualquier petición que la traiga, para que no la pueda poner el cliente. `app/layout.tsx` y el banco de estrés la resuelven con `resolveLang({ url, cookie, acceptLanguage })` (`lib/detect-lang.ts`). Para tocarlo, primero hay que leer la guía de `node_modules/next/dist/docs/`, como manda AGENTS.md.

**Límites, por ser provisional.** No se construye nada encima de este mecanismo: ni navegación, ni enlaces internos que arrastren `?lang`, ni `hreflang`, ni rutas por idioma. Cuando llegue el selector de la app final, esto se retira.

## 6. Cambios de regla y de documentación

Se hacen en el mismo trabajo que el código, no después.

### 6.1 Regla del botón de conversión

No se crea ningún token: el hero usa la variante `secondary` que ya existe. Lo que cambia es la regla.

**Regla nueva.** La acción de conversión del sitio (agendar la llamada) va en `Button` `secondary`, el morado sólido, y es la única acción sólida de su vista. `default` (tinta) sigue siendo el botón principal en las vistas que no tienen esa acción. Sigue prohibido el morado en fondos de sección, párrafos y titulares.

| Archivo | Qué se actualiza |
|---|---|
| `DESIGN.md` | La regla de la tinta, La regla del secundario, Buttons › Variantes (uso de `default` y `secondary`) y los dos «Don't» que prohíben el morado en el botón principal. Añadir el sistema de tres colores del hero |
| `AGENTS.md` | Reglas 1 y 10 |
| `PRODUCT.md` | Brand Commitments (el morado, «botones secundarios») y Product Principles, si hace falta precisar la acción principal |
| `.impeccable/design.json` | Solo si recoge esas reglas |

### 6.2 Posicionamiento

`PRODUCT.md`: Users («un sistema hecho a medida»), Product Purpose («estudio de software a medida»), Positioning y Brand Commitments (el descriptor). `DESIGN.md`: la frase del Overview que habla de «quien decide comprar software a medida».

### 6.3 Idioma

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
3. Actualizar las reglas y la documentación (sección 6).
4. Cambiar el copy (sección 3) y, si entra en el alcance, los textos de la sección 7.
5. Ajustar `components/home/Hero.tsx` y `components/home/hero.module.css` (sección 5).
6. Quitar el botón de idioma de la cabecera y resolver el idioma por la URL (sección 5.1).
7. Verificar con Playwright (sección 9, completa) y anotar el resultado en la sección 11.

## 9. Verificación

El hero no se da por terminado hasta pasar esta sección entera en un navegador real, con Playwright. Todo se mide; nada se aprueba a ojo. Un fallo se anota con su cifra en la sección 11 y se corrige, no se omite.

### 9.1 Herramienta y preparación

- **Playwright por MCP.** Está declarado en `.mcp.json` (`@playwright/mcp`) y se usa con sus herramientas: `browser_navigate`, `browser_resize`, `browser_evaluate`, `browser_take_screenshot`, `browser_snapshot`, `browser_press_key`, `browser_hover`, `browser_emulate_media`, `browser_console_messages`, `browser_network_requests` y `browser_close`. El proyecto no tiene `@playwright/test` ni script de pruebas: no se instala nada ni se añaden dependencias sin preguntar.
- **Servidor.** Se prueba contra `next dev` en `http://localhost:3000`. Si ya hay uno escuchando, se usa ese; si no, quien ejecuta arranca el suyo y al terminar para solo ese. El `next start` del 3100, si está, sirve la última compilación y no incluye los cambios: no vale para esta verificación.
- **Páginas.** La home (`/`) y el banco de estrés (`/dev/hero-stress?data=demo` y `?data=worst`), que pinta el mismo marcado con el copy real o con el peor caso (`app/dev/hero-stress/_stress/fixtures.ts`). El banco aplica la misma regla de la sección 5.1 que el layout (antes sacaba el idioma solo de la cookie), así que `&lang=es` funciona sin botón de idioma.
- **Antes de medir o capturar.** Esperar a `document.fonts.ready`, a que la imagen esté decodificada (`img.complete` y `naturalWidth > 0`) y a que acabe la entrada (1,2 s; `hero.module.css`). Una captura tomada antes sale con el texto o la imagen a media opacidad.
- **Capturas.** Se guardan fuera del repo: `filename` con ruta absoluta, porque una ruta relativa cae en la raíz del proyecto. Nombre: `hero-<página>-<idioma>-<datos>-<ancho>x<alto>.png`.

### 9.2 Matriz

Ocho tamaños, en los dos idiomas (`?lang=es` y `?lang=en`) y, en el banco, con los dos juegos de datos. Una captura por combinación.

| Tamaño | Por qué |
|---|---|
| 320 × 568 | Reflow de WCAG 1.4.10: sin desplazamiento horizontal |
| 375 × 812 | Móvil de referencia del sistema |
| 768 × 1024 | Tableta en vertical; hoy deja una franja blanca bajo la sección |
| 1024 × 768 | Primer ancho con el encuadre ancho; hoy deja unos 250 px vacíos arriba |
| 1280 × 720 | Portátil bajo: el caso más apretado en altura |
| 1366 × 768 | Portátil común |
| 1440 × 900 | Escritorio de referencia del sistema |
| 1920 × 1080 | Monitor grande: el titular no pasa de 64 px y el objeto no se pixela |

### 9.3 Maquetación (con `browser_evaluate`)

- **Sin desbordamiento:** `document.documentElement.scrollWidth <= clientWidth` en los ocho tamaños.
- **El texto no pisa el objeto.** La caja del objeto se saca de los píxeles, no se supone: se dibuja la imagen cargada en un `canvas`, se buscan las columnas y filas que se apartan de #F5F4F7 en más de 6/255 y se pasa esa caja a coordenadas de página. Desde 1024 px, las cajas del `h1` y del bloque de frase y botón (`getBoundingClientRect`) no la tocan y dejan al menos `gap-grid` de aire. También con `data=worst`.
- **El objeto cabe en el 40 % central** del ancho del encuadre ancho (criterio de 4.6), con esa misma caja.
- **Líneas del titular** desde 1024 px con el copy real: 4 en español y 3 en inglés (`Range.getClientRects`). Si no se cumple, se ajusta la columna, no el texto. Con `data=worst` no se cuentan líneas: solo se exige que no pise ni desborde.
- **1024–1279 px:** la imagen ocupa todo el alto de la sección; desaparece el hueco superior.
- **< 1024 px:** la sección llega al borde inferior de la ventana o la cierra la sección siguiente; no queda franja blanca. El botón ocupa todo el ancho por debajo de 640 px.
- **Sin saltos:** `layout-shift` acumulado en 0 durante la carga (`PerformanceObserver` con `buffered: true`). La imagen conserva `width`, `height` y `fetchPriority="high"`.

### 9.4 Imagen y color

- **Costura:** en el `canvas`, los cuatro bordes de cada encuadre difieren del fondo calculado de la sección en 1/255 como máximo. Se comprueba en AVIF y en WebP; el WebP hay que abrirlo aparte, porque el navegador elige el AVIF.
- **Encuadre servido** (`browser_network_requests`): el ancho desde 1024 px y el vertical por debajo; se descarga uno, no los dos. Pesos dentro de la referencia de 4.5.
- **Botón:** `data-variant="secondary"` y `data-size="lg"`, alto de 52 px, y `href` que empieza por `mailto:`. Es el único control de acción del hero.
- **Colores reales.** Los tokens están en oklch y el estilo calculado puede no venir en RGB: para compararlo se pinta el color en un `canvas` de 1 × 1 y se lee el píxel. Con eso se mide el contraste de los pares de la sección 1.1: blanco sobre el botón, en reposo y en hover (`browser_hover`), tinta y gris sobre el papel.
- **El morado en dos puntos:** se recorren los elementos de la cabecera y del hero y ninguno tiene color, fondo o borde morado salvo el botón; el logo va aparte. El contorno de foco es morado por sistema y no cuenta.
- **Al 100 %:** captura con `scale: "device"` del objeto, sin cantos deformes ni texto (criterios de 4.6).

### 9.5 Idioma, teclado y movimiento

- **HTML inicial, antes de hidratar:** `fetch('/?lang=es')` y `fetch('/?lang=en')` desde la página devuelven `<html lang>` y el titular en ese idioma. Mirar el DOM ya hidratado no demuestra nada: el fallo que se busca es un cambio de idioma después de la primera pintura.
- **Precedencia:** con la cookie `mwl-lang=es` puesta, `/?lang=en` sale en inglés y `/` vuelve al español. `/?lang=fr` se ignora. Sin cookie (`credentials: "omit"`) y con `Accept-Language: es`, `/` sale en español.
- **El parámetro no escribe la cookie:** `document.cookie` es el mismo antes y después de cargar con `?lang=`.
- **Sin botón de idioma:** `browser_snapshot` no muestra ningún botón en la cabecera. Sí muestra un solo `h1` con el texto exacto de la sección 3, y la imagen no aparece en el árbol de accesibilidad (`alt=""`).
- **Teclado:** `Tab` recorre logo y botón, en ese orden. El foco se ve: contorno de 2 px con 2 px de separación, comprobado en captura.
- **Movimiento reducido:** con `browser_emulate_media` y `reducedMotion: "reduce"`, la imagen y el texto están a opacidad 1 desde la primera pintura y `animation-name` es `none`. Sin esa preferencia, la entrada anima solo la opacidad y una sola vez.
- **Consola limpia** (`browser_console_messages`): ningún error ni aviso, tampoco de hidratación, en los dos idiomas.
- **Red** (`browser_network_requests`): ninguna petición a `fonts.googleapis.com` ni a `fonts.gstatic.com`, y ningún 404.

### 9.6 Fuera del hero, estático y cierre

- `/design-system` sigue pintando sin errores de consola, en claro y en oscuro: cambian `hero.lead` y la regla del botón.
- `npm run lint` y `npx tsc --noEmit`.
- `npm run build` reescribe `.next`: solo se ejecuta si el 3100 no está escuchando o con permiso explícito para pararlo. Si no se puede, se anota en la sección 11 como no verificado.
- Al cerrar: `browser_close`, borrar `.playwright-mcp/` (no está en `.gitignore`), parar solo el servidor que arrancó quien ejecuta y confirmar con `git status` que no quedan capturas ni carpetas temporales en el repo.
- En la sección 11 se anota, por cada bloque de 9.3 a 9.6, si pasó o falló y con qué cifra, y la carpeta donde quedaron las capturas.

## 10. Entorno y límites

- Rama `redesign`. A 2026-12-17 el único cambio sin commit es este archivo; se comprueba con `git status` antes de empezar. No se usa worktree. No se hace commit sin preguntar.
- Coste cero: ni créditos, ni suscripciones nuevas, ni licencias.
- Suele haber un `next dev` en el puerto 3000 y un `next start` en el 3100 que no son de quien ejecuta: no se paran, y no se reconstruye `.next` mientras el 3100 esté corriendo.
- El MCP de Playwright crea `.playwright-mcp/` en la raíz: se borra al terminar y las capturas se guardan fuera del repo (procedimiento en la sección 9).
- No se publican cifras, testimonios ni clientes sin verificar (PRODUCT.md › Evidence on Hand).

## 11. Registro

| Fecha | Qué se hizo | Resultado |
|---|---|---|
| 2026-12-17 | Brief, especificación y prompt aprobados | Sin ejecutar |
| 2026-12-17 | Decidido: sin botón de idioma; idioma por la URL, provisional | Sin ejecutar |
| 2026-12-17 | Definido el sistema de tres colores (papel, tinta, amatista). Acento en la placa y en el botón; se descartan la línea morada del titular y el rol `brand` | Sin ejecutar |
| 2026-12-17 | Detallada la verificación con Playwright (sección 9): herramienta, matriz de ocho tamaños, mediciones y cierre | Sin ejecutar |
| 2026-12-18 | Imagen (4.2–4.6): render propio con Blender 5.3 Cycles y posproducción con numpy/Pillow, sin coste. Lado L, grosor 18 %, hueco 9,5 %, giro 35°, elevación 15°, 90 mm en el ancho y 100 mm en el vertical. Revisada por un crítico independiente en dos rondas | Pasa. Objeto: 31,6 % del ancho con centro en el 50,0 % (x 0,342–0,658) en el ancho y 58,7 % en el vertical; mismo objeto (IoU 0,96). Costura: AVIF 1/255 (el fondo se decodifica como 245,245,247: es el mínimo con matriz BT.601 en Pillow) y WebP 0. Placa amatista con mediana #7A3A8E, cuota morada del 19,7 %. Pesos: ancho 185,3 KB (AVIF) y 123,4 KB (WebP); vertical 92,1 y 70,8 KB. Avisos menores del crítico que no bloquean: la cuota morada está en el techo del 20 %; negros a 0–4/255 en el hueco entre la amatista y la tinta; grano de la amatista algo grueso al 100 %; el vertical deja un 39 % de papel arriba |
| 2026-12-18 | Documentación (6.1–6.3): DESIGN.md (regla de la tinta y del secundario, Buttons › Variantes, sistema de tres colores, Pendientes, Do/Don't), AGENTS.md (reglas 1 y 10), PRODUCT.md (Users, Purpose, Positioning, Brand Commitments, Principles) y `.impeccable/design.json`. También el comentario de `components/ui/button.tsx` y README.md | Hecho. design.json es un JSON válido. Contrastes recalculados: 7,4 / 11,6 / 6,8 / 15,5 / 6,6 |
| 2026-12-18 | Copy (3) y sección 7: `hero.headline`, `hero.headlineRest` y `hero.lead` reescrito; taglines, metadata y JSON-LD de `app/layout.tsx`, `app/manifest.ts` y `app/opengraph-image.tsx` | Hecho. El servicio «Desarrollo de Software a Medida» se queda en la lista. `services.eyebrow` (ES «de punta a punta») no se pinta y no se ha tocado |
| 2026-12-18 | Código (5 y 5.1): `Hero.tsx` y `hero.module.css` (valores ajustables en propiedades `--hero-*`), `SiteHeader.tsx` solo con el logo (fuera el botón de idioma y `StableLabel`), `proxy.ts` nuevo, `lib/detect-lang.ts`, `app/layout.tsx` y el banco de estrés | Hecho. Columna del titular de 6em (`min-w-min` para que una palabra más larga que la columna no se salga de la caja). Imagen centrada en el 54,5 % entre 1024 y 1279 y en el 50 % desde 1280 |
| 2026-12-18 | 9.3 Maquetación: 8 tamaños × 2 idiomas × 3 juegos (home, banco con `demo` y banco con `worst`), 48 cargas | Pasa. Sin desbordamiento horizontal en las 48. Desde 1024, aire mínimo con el objeto: titular 41,7 px y bloque 43,2 px (gap-grid 24 px); con `worst`, 30,1 px y 26,6 px. Objeto en el 40 % central (31,6 %). Líneas: ES 4 y EN 3 en 1024, 1280, 1366, 1440 y 1920. De 1024 a 1279, la imagen mide lo mismo que la sección (696 = 696 a 1024×768 y 648 = 648 a 1280×720). Por debajo de 1024, la sección llega al borde (acaba en 834 px a 375×812 y en 1024 a 768×1024). Botón a todo el ancho: 265 px a 320 y 320 px a 375. CLS 0 en las 48. Fallo encontrado y corregido: con `worst` en inglés, «compromises.» se salía de la caja del `h1` (12–15 px); con `min-w-min` queda en 0 |
| 2026-12-18 | 9.4 Imagen y color | Pasa. Costura contra el fondo calculado de la sección (245,244,247): `hero-wide.avif` 1, `hero-wide.webp` 0, `hero-tall.avif` 1, `hero-tall.webp` 0. Encuadre servido, con la caché vaciada: a 1440 y 1024 se descarga solo `hero-wide.avif`; a 1023 y 375, solo `hero-tall.avif`. Botón: `secondary` y `lg`, 52 px, `mailto:`, única acción. Contraste medido en canvas: blanco sobre el botón 7,44 (11,57 en hover, #522566), tinta sobre el papel 15,52, gris sobre el papel 6,55 y botón sobre el papel 6,79. Morado: de 17 elementos de la cabecera y el hero, solo el botón (el logo va aparte). Captura del objeto al 100 %: sin texto ni cantos deformes |
| 2026-12-18 | 9.5 Idioma, teclado y movimiento | Pasa. HTML inicial: `/?lang=es` da `lang="es"` e «Ingeniería de software, de principio a fin.»; `/?lang=en` da `lang="en"` y «Software engineering, end to end.». Precedencia: con cookie es, `?lang=en` sale en inglés; sin parámetro y con `?lang=fr` sale en español; sin cookie y con Accept-Language es, en español. La cabecera interna falsificada se ignora en todas las rutas, también en el 404 de una ruta con punto (corregido tras la revisión: segunda entrada del matcher con `has`). La cookie está vacía antes y después de cargar con `?lang`. Árbol de accesibilidad: la cabecera solo tiene el enlace «Mindware Labs, inicio» y ningún botón; un `h1` con el texto exacto; la imagen no aparece. Tab: primero el logo y después el botón, con `:focus-visible`, contorno sólido de 2 px y separación de 2 px. Movimiento reducido: `animation-name: none` y opacidad 1 desde la primera lectura; sin esa preferencia, la animación solo toca la opacidad y corre una vez. Consola: 0 errores y 0 avisos en ES y EN. Red: 0 peticiones a Google Fonts y ninguna respuesta de 400 o más |
| 2026-12-18 | 9.6 Fuera del hero, estático y cierre | Pasa. `/design-system` responde 200 sin errores ni avisos con `prefers-color-scheme` claro y oscuro, y se pinta el tramo `.dark`. `npm run lint` y `npx tsc --noEmit` terminan con 0. `npm run build` también termina con 0: no había nada escuchando en el 3100, y Next 16 compila `next dev` en `.next/dev`. Playwright cerrado y `.playwright-mcp/` borrado. Capturas (54) en `C:\Users\richa\AppData\Local\Temp\claude\s\264699298015\scratchpad\shots`, fuera del repo |
| 2026-12-18 | Revisión adversarial: tres revisores (código, sistema de diseño y documentación) y un verificador independiente por cada uno | Corregido: el matcher de `proxy.ts` (borra la cabecera interna en todas las rutas y deja fuera el POST `/dev/hero-render/save`, que habría truncado cuerpos de más de 10 MB), README.md y este estado. Pendiente, a decidir: (1) el botón del hero lleva clases de maquetación desde `lg` (`lg:h-auto lg:min-h-13 lg:py-3 lg:whitespace-normal lg:text-center lg:text-balance`) para partir línea con textos más largos que el real; con el copy real mide 52 px, pero DESIGN.md no contempla un `lg` de alto variable; la alternativa es llevar esa opción al componente `Button` y documentarla. (2) La imagen de Open Graph usa la fuente por defecto de `next/og` (Geist) en lugar de Space Grotesk: es anterior a este trabajo y pide añadir un TTF estático de Space Grotesk |
