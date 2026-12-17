---
name: Mindware Labs
description: Sitio del estudio de software a medida Mindware Labs. Tinta sobre fondo claro; el morado de marca, solo como acento.
colors:
  background: "#FFFFFF"
  foreground: "#1E1B22"
  card: "#FFFFFF"
  primary: "#1E1B22"
  primary-hover: "#302C35"
  primary-foreground: "#FFFFFF"
  secondary: "#F5F4F7"
  secondary-hover: "#EBE9EE"
  muted: "#F5F4F7"
  muted-foreground: "#5B5563"
  subtle-foreground: "#716C79"
  accent: "#7A3A8E"
  accent-hover: "#522566"
  accent-foreground: "#FFFFFF"
  accent-soft: "#F8EDFB"
  accent-soft-foreground: "#522566"
  accent-border: "#EADFF0"
  border: "#DDDAE1"
  border-strong: "#C4C0CA"
  input: "#958F9C"
  ring: "#7A3A8E"
  selection: "#D9B8E6"
  success: "#2E7D5B"
  success-soft: "#E7F8EF"
  success-border: "#BBE2CD"
  warning: "#875814"
  warning-soft: "#FFF2DF"
  warning-border: "#F6D0A6"
  error: "#B3261E"
  error-soft: "#FFEFED"
  error-border: "#F7CCC5"
typography:
  display:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 1.55rem + 4.8vw, 5.5rem)"
    fontWeight: 650
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.45rem + 2.2vw, 3.5rem)"
    fontWeight: 620
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1.2rem + 0.75vw, 1.875rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.04rem + 0.36vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "-0.011em"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "-0.006em"
  body-sm:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.57
    letterSpacing: "0em"
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.006em"
  caption:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.004em"
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
  "16": "64px"
  "24": "96px"
  "32": "128px"
  gutter: "clamp(1.25rem, 0.55rem + 3vw, 3rem)"
  grid: "clamp(1rem, 0.7rem + 1.25vw, 2rem)"
  section-head: "clamp(2.5rem, 1.95rem + 2.3vw, 4rem)"
  section: "clamp(4.5rem, 2.9rem + 6.6vw, 9rem)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 20px"
  button-accent-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 20px"
  button-secondary-hover:
    backgroundColor: "{colors.secondary-hover}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 14px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "24px"
---

# Design System: Mindware Labs

Fuente de verdad visual del sitio. La implementación vive en `app/globals.css` (tokens) y `components/ui/` (componentes base); el muestrario vivo está en `/design-system`, disponible solo con `next dev`. La verdad de producto (público, propuesta, pruebas) está en [PRODUCT.md](PRODUCT.md).

Este documento fija los fundamentos: color, tipografía, espaciado, rejilla, forma, elevación y componentes base. La composición de cada página (hero, orden de secciones, imagen, movimiento distintivo) se decide al diseñar esa página y nunca puede contradecir lo que hay aquí.

## Overview

**Creative North Star: "La especificación anotada"**

Un documento técnico impreso en tinta y revisado a mano. Todo lo estructural, desde el texto y los botones hasta los bordes y los tramos oscuros, es tinta sobre papel claro. El morado de Mindware Labs es la marca del revisor: aparece solo donde hay algo que señalar, como el foco, la selección, un enlace o la única acción que merece destacar sobre las demás. Como es escaso, se ve.

La claridad manda sobre la impresión. El sitio le habla a quien decide comprar software a medida, en inglés y en español, y tiene que leerse en una oficina de día, en un portátil o en el móvil entre reuniones: por eso es claro, de alto contraste y con una jerarquía que se entiende sin leer. Los tramos oscuros dan ritmo y peso a los momentos que lo merecen; no son un modo oscuro.

Se rechaza de forma explícita el sitio anterior: fondos ciruela, nebulosas y auroras animadas, texto con degradado brillante y etiquetas en pastilla sobre los titulares. También se rechaza el exceso de morado: el morado deja de ser el color principal.

**Key Characteristics:**
- Tinta casi negra (#1E1B22) como color principal: texto, acción principal y tramos oscuros.
- Morado solo como acento, dosificado y con funciones concretas.
- Fondo blanco con superficies hundidas en gris tinta muy claro; ningún gris neutro puro.
- Schibsted Grotesk en los titulares, Inter en todo lo demás.
- Plano: bordes y capas tonales; una única sombra, reservada para lo que flota.
- Contraste WCAG AA verificado en cada par de colores, en claro y en oscuro.

## Colors

Estrategia contenida: neutros teñidos con el tono de la tinta de marca más un único acento, el morado.

### Primary

- **Tinta** (#1E1B22, `ink-900`, el INK de la guía de marca): texto principal (`foreground`), botón principal (`primary`) y fondo de los tramos oscuros. Su hover es **Grafito** (#302C35, `ink-800`, `primary-hover`).
- **Blanco** (#FFFFFF): fondo de página (`background`), tarjetas (`card`) y texto sobre tinta (`primary-foreground`).

### Secondary

El morado de marca, siempre como acento:

- **Amatista** (#7A3A8E, `plum-500`, el AMETHYST de marca): `accent` y `ring`. Botón de acento, anillo de foco, texto de acento y subrayado de enlaces.
- **Morado Mindware** (#522566, `plum-700`, el PURPLE de marca): `accent-hover` y `accent-soft-foreground`.
- **Niebla** (#F8EDFB, `plum-50`, MIST): `accent-soft`, tinte de fondo para estados de selección o información.
- **Lavanda** (#EADFF0, `plum-100`, LAVENDER): `accent-border`.
- **Lila** (#D9B8E6, `plum-200`): selección de texto (`selection`).

### Neutral

Rampa `ink`, con el matiz 305 de la tinta de marca y croma que se apaga hacia los extremos:

| Paso | Hex | Rol principal |
|---|---|---|
| ink-25 | #FAFAFC | Texto principal en tramos oscuros |
| ink-50 | #F5F4F7 | `muted` y `secondary`: superficie hundida, secciones alternas |
| ink-100 | #EBE9EE | `secondary-hover` |
| ink-200 | #DDDAE1 | `border` |
| ink-300 | #C4C0CA | `border-strong`; texto secundario en oscuro |
| ink-350 | #A19CA8 | Texto tenue en oscuro |
| ink-400 | #958F9C | `input`: borde de campos (3.14:1) |
| ink-500 | #716C79 | `subtle-foreground`: placeholder y notas |
| ink-600 | #5B5563 | `muted-foreground`: texto secundario (el SLATE de marca) |
| ink-700 | #443E4B | Bordes en oscuro |
| ink-800 | #302C35 | `primary-hover`; tarjetas en oscuro |
| ink-900 | #1E1B22 | `foreground`, `primary`, fondo oscuro (el INK de marca) |
| ink-950 | #100E13 | Velo de los diálogos |

Rampa `plum`: 50 #F8EDFB · 100 #EADFF0 · 200 #D9B8E6 · 300 #C190D5 · 400 #AD74C3 · 500 #7A3A8E · 700 #522566 · 900 #3D1A4E. Los pasos 50, 100, 400, 500 y 700 son la paleta oficial; 200, 300 y 900 son tintes de ella.

### Estados

| Estado | Texto / icono | Fondo suave | Borde | En oscuro (texto · fondo · borde) |
|---|---|---|---|---|
| Éxito (`success`) | #2E7D5B | #E7F8EF | #BBE2CD | #79CCA4 · #1A3428 · #2C5743 |
| Alerta (`warning`) | #875814 | #FFF2DF | #F6D0A6 | #F2B772 · #3B2A17 · #6E4E27 |
| Error (`error`, alias `destructive`) | #B3261E | #FFEFED | #F7CCC5 | #EF8070 · #44241F · #804037 |
| Información (`info`) | = `accent` | = `accent-soft` | = `accent-border` | = acento en oscuro |

El WARNING de la guía de marca (#B7791F) no se usa en la web: como texto sobre blanco se queda en 3.6:1. #875814 es su variante accesible.

### Tramos oscuros

Una sección con `className="dark"` remapea todos los roles; el marcado de dentro no cambia. Valores en oscuro: `background` ink-900 · `card` y `muted` ink-800 · `foreground` ink-25 · `muted-foreground` ink-300 · `subtle-foreground` ink-350 · `primary` ink-25 con texto ink-900 y hover ink-100 · `accent` plum-300 con texto ink-900 y hover plum-200 · `accent-soft` plum-900 · `border` ink-700 · `border-strong` ink-600 · `input` ink-500 · `ring` plum-200 · `selection` plum-700 con texto blanco.

### Contraste verificado

Todos los pares se calcularon con la fórmula de WCAG 2.2. Mínimos: 4.5:1 en texto, 3:1 en texto grande, bordes de campos e indicadores de foco.

| Par | Claro | Oscuro |
|---|---|---|
| `foreground` sobre `background` / `muted` / `card` | 17.0 / 15.5 / 17.0 | 16.3 / 13.1 / 13.1 |
| `muted-foreground` sobre `background` / `muted` | 7.2 / 6.6 | 9.5 / 7.6 |
| `subtle-foreground` sobre `background` / `muted` | 5.1 / 4.7 | 6.3 / 5.1 |
| `accent` como texto sobre `background` / `muted` | 7.4 / 6.8 | 6.7 / 5.4 |
| `primary-foreground` sobre `primary` / `primary-hover` | 17.0 / 13.7 | 16.3 / 14.1 |
| `accent-foreground` sobre `accent` / `accent-hover` | 7.4 / 11.6 | 6.7 / 9.7 |
| `accent-soft-foreground` sobre `accent-soft` | 10.2 | 8.2 |
| `input` (borde) sobre `background` | 3.1 | 3.3 |
| `ring` sobre `background` | 7.4 | 9.7 |
| Estados: texto sobre blanco / sobre su fondo suave | éxito 5.0 / 4.5 · alerta 6.1 / 5.5 · error 6.5 / 5.9 | éxito 8.9 / 7.0 · alerta 9.6 / 7.7 · error 6.5 / 5.3 |
| Texto sobre `selection` | 9.7 | 11.6 |

### Named Rules

**La regla de la tinta.** Todo lo estructural es tinta: texto, botón principal, iconos, bordes y tramos oscuros. Si un elemento no está señalando nada, no es morado.

**La regla del revisor.** El morado marca, no rellena. Usos permitidos: anillo de foco, selección de texto, subrayado y hover de enlaces, el botón `accent` (como mucho uno por vista, y nunca en lugar del principal), estados activos o seleccionados, el estado de información, marcadores pequeños y el logo. Prohibido: fondos de sección morados, el botón principal en morado, degradados y texto morado en párrafos. Prueba rápida: en cualquier pantalla, el morado no debería ocupar más de una fracción pequeña de la superficie.

**La regla de la paleta cerrada.** La paleta por defecto de Tailwind está desactivada (`--color-*: initial`): `bg-gray-500` o `text-purple-600` no existen. Los componentes usan roles (`bg-primary`, `text-muted-foreground`) y nunca hex ni valores arbitrarios de color. Las primitivas (`ink-*`, `plum-*`) solo aparecen en `app/globals.css` y en casos sin rol equivalente.

## Typography

**Display Font:** Schibsted Grotesk (variable 400–900, con `latin-ext`; respaldo ui-sans-serif, system-ui). Grotesca robusta, de carácter periodístico y directa. A tamaño grande se distingue de Inter sin desentonar, y es la voz de los titulares.

**Body Font:** Inter (variable, con eje óptico `opsz` y `latin-ext`; respaldo ui-sans-serif, system-ui). Es la tipografía de texto de la guía de marca: legible, neutra y con muy buen español. El detector de `impeccable` la marca como "fuente sobreusada"; se mantiene por ser compromiso de marca.

Ambas se cargan con `next/font/google` en `app/layout.tsx` y llegan como `--font-inter` y `--font-schibsted`, expuestas en Tailwind como `font-sans` y `font-display`.

### Hierarchy

Cada rol es una utilidad (`text-display`, `text-body`…) que fija tamaño, interlineado, tracking y peso a la vez. Los roles display, headline y title van con `font-display`; los `h1`–`h3` ya la heredan.

| Rol | Utilidad | Fuente y peso | Tamaño 375px → 1440px | Interlineado | Tracking | Uso |
|---|---|---|---|---|---|---|
| **Display** | `text-display` | Schibsted 650 | 44 → 88px | 1.0 | −0.035em | El titular del hero. Uno por página, en el `h1` |
| **Headline** | `text-headline` | Schibsted 620 | 32 → 55px (tope 56) | 1.06 | −0.03em | Título de sección (`h2`) |
| **Title** | `text-title` | Schibsted 600 | 22 → 30px | 1.2 | −0.02em | Títulos de bloque y tarjeta (`h3`) |
| **Lead** | `text-lead` | Inter 400 | 18 → 21px | 1.55 | −0.011em | Párrafo de entrada bajo un titular |
| **Body** | `text-body` | Inter 400 | 16px | 1.625 | −0.006em | Texto corrido (por defecto en `body`) |
| **Body sm** | `text-body-sm` | Inter 400 | 14px | 1.57 | 0 | Texto secundario denso, notas de tarjeta |
| **Label** | `text-label` | Inter 500 | 15px | 1.25 | −0.006em | Botones, navegación, etiquetas de campo |
| **Caption** | `text-caption` | Inter 400 | 13px | 1.45 | 0.004em | Metadatos, pies, letra pequeña (en `muted-foreground`) |

Pesos permitidos: Inter 400, 500 y 600; Schibsted Grotesk 600, 620 y 650. Mayúsculas y minúsculas de frase en titulares; nada en mayúsculas sostenidas.

### Named Rules

**La regla de la medida.** El texto corrido no pasa de `max-w-text` (42rem, unos 70 caracteres). Los titulares llevan `text-wrap: balance` y los párrafos `text-wrap: pretty`, ya aplicados en la base.

**La regla de los dos idiomas.** Cada titular se prueba en inglés y en español en todos los anchos: el español ocupa entre un 20 y un 30% más. Si una línea solo funciona en un idioma, el diseño está mal.

**La regla sin antetítulos.** No hay etiquetas pequeñas en mayúsculas encima de los titulares, ni números de sección decorativos (01 / 02 / 03). La jerarquía la hacen el tamaño y el espacio.

## Layout

Base de 4px (la de Tailwind: `p-4` = 16px). Pasos de uso común: 4, 8, 12, 16, 24, 32, 48, 64, 96 y 128px. Más espacio encima de un titular que debajo; grupos apretados por dentro y bien separados entre sí.

| Token | Utilidad | 375px | 1440px | Uso |
|---|---|---|---|---|
| `gutter` | `px-gutter` | 20px | 48px | Margen lateral de la página |
| `grid` | `gap-grid` | 16px | 29px (tope 32) | Separación entre columnas |
| `section-head` | `mb-section-head`, `gap-section-head` | 40px | 64px | De la cabecera de una sección a su contenido |
| `section` | `py-section` | 72px | 141px (tope 144) | Relleno vertical de cada sección |

**Contenedores.** `page-container`: hasta 76rem (1216px) de contenido más el `gutter` a cada lado; es el contenedor por defecto. `page-container-wide`: hasta 90rem (1440px), para imagen o piezas que piden aire. `max-w-text`: 42rem, para texto corrido.

**Rejilla.** `page-grid`: 4 columnas en móvil, 8 desde 768px (`md`) y 12 desde 1024px (`lg`), con `gap-grid` entre columnas. Puntos de corte: los de Tailwind (sm 640, md 768, lg 1024, xl 1280, 2xl 1536px).

**Ritmo de sección.** Cada sección lleva `py-section`. El fondo alterna entre `background` y `muted` para separar bloques sin líneas, y uno o dos tramos `.dark` por página dan peso a los momentos clave (por ejemplo, la llamada final a la acción).

Objetivo táctil mínimo: 44 × 44px en todo control interactivo.

## Elevation & Depth

Plano, con capas tonales y bordes. Una superficie se separa por color (`background` → `muted` → `card`) o por un borde de 1px, no por sombra. Cada elemento declara su elevación una sola vez: borde o sombra, nunca ambos.

**Shadow Vocabulary**
- **overlay** (`shadow-overlay`: `0 1px 2px oklch(22.9% 0.014 304.7 / 0.06), 0 12px 32px -8px oklch(22.9% 0.014 304.7 / 0.18)`): solo para lo que flota sobre la página, como menús, popovers y diálogos. Las tarjetas no llevan sombra.

**Movimiento** (tokens de apoyo): curva de salida `ease-out` = `cubic-bezier(0.23, 1, 0.32, 1)` y `ease-in-out` = `cubic-bezier(0.77, 0, 0.175, 1)`. Duraciones: 150ms para hover y pulsación, 200ms para piezas pequeñas (popover, tooltip), 300ms para paneles y hasta 500ms para entradas. Toda animación respeta `prefers-reduced-motion`.

## Shapes

Esquinas suavemente redondeadas, en eco de los nodos circulares del logo. Escala: `rounded-md` 6px (controles diminutos), `rounded-lg` 8px (botones y campos, el radio de la guía de marca), `rounded-xl` 12px (tarjetas y paneles), `rounded-2xl` 16px (imagen grande y paneles destacados) y `rounded-full` (etiquetas, avatares e indicadores). Bordes siempre de 1px y en un rol de borde.

**La regla del borde completo.** Nunca una barra de color en un solo lado de una caja (borde lateral, sombra interior o pseudoelemento). Para destacar, borde completo, tinte de fondo o un icono.

## Components

### Buttons

Firmes y rectangulares, con 8px de radio, `text-label` (Inter 500) y 44px de alto por defecto. Implementados en `components/ui/button.tsx`.

- **Primario** (`variant="default"`): `primary` (tinta) con texto blanco; hover `primary-hover`. La acción principal de la vista.
- **Acento** (`variant="accent"`): `accent` con texto `accent-foreground`; hover `accent-hover`. Como mucho uno por vista, para una acción que el diseño quiera señalar aparte. Nunca sustituye al primario.
- **Secundario** (`variant="secondary"`): `secondary` con texto `foreground`; hover `secondary-hover`.
- **Contorno** (`variant="outline"`): fondo `background`, borde `border-strong`; hover `muted`.
- **Fantasma** (`variant="ghost"`): sin fondo; hover `muted`.
- **Destructivo** (`variant="destructive"`): `error-soft` con texto `error` y borde `error-border`; hover con borde `error`.
- **Enlace** (`variant="link"`): texto `foreground` subrayado en `accent`; hover a texto `accent`.
- **Tamaños:** `sm` 36px · `default` 44px · `lg` 52px · `icon` 44 × 44px.
- **Estados:** foco con contorno de 2px en `ring` y 2px de separación; pulsado baja 1px; deshabilitado al 50% de opacidad y sin eventos; `aria-invalid` con borde `error`.

### Inputs

Implementados en `components/ui/input.tsx`. 44px de alto, 8px de radio, fondo `background`, borde `input` (3:1), texto `text-body` (16px, que además evita el zoom de iOS) y placeholder en `subtle-foreground`. Foco: borde `ring` más halo `ring` al 50%. Error (`aria-invalid`): borde `error`. Deshabilitado: 50% de opacidad.

### Cards

Fondo `card`, borde `border`, `rounded-xl` y relleno de 24px (`p-6`). Sin sombra. Nunca una tarjeta dentro de otra.

### Links

En texto corrido, el enlace mantiene el color del texto con subrayado de 1px en `accent` y separación de 0.2em; en hover, el texto pasa a `accent`.

### Status messages

Fondo suave del estado, borde del estado y radio `rounded-xl`. El título va en el color del estado y el cuerpo en `foreground`. El color nunca va solo: siempre lo acompaña un texto o un icono que nombre el estado.

### Focus, selection and browser surfaces

Foco global con `:focus-visible`: contorno de 2px en `ring` y 2px de separación. Selección de texto en `selection`. Cursor de texto y controles nativos (`caret-color`, `accent-color`) en `accent`. Barra de desplazamiento en `ink-300` (`ink-600` en oscuro).

### Pendientes

`components/ChatbotWidget.tsx` conserva colores del diseño anterior (hex de ciruela y degradado) y no está montado. Hay que pasarlo a roles antes de volver a usarlo. La navegación y el pie de página todavía no existen.

## Do's and Don'ts

### Do:
- **Do** usar siempre roles semánticos (`bg-background`, `text-muted-foreground`, `bg-primary`, `border-border`) en componentes y páginas.
- **Do** usar las utilidades de rol tipográfico (`text-display`, `text-headline`, `text-title`, `text-lead`, `text-body`, `text-body-sm`, `text-label`, `text-caption`) en todo código nuevo.
- **Do** maquetar con `page-container`, `page-grid`, `py-section`, `px-gutter` y `gap-grid`.
- **Do** marcar los tramos oscuros con `className="dark"` y dejar que los roles se remapeen solos.
- **Do** mantener una sola acción principal (`primary`) por vista.
- **Do** comprobar el contraste de cualquier par nuevo (4.5:1 en texto y 3:1 en bordes de campo y foco) antes de añadirlo.
- **Do** probar cada pantalla en inglés y en español, a 375px y en escritorio.
- **Do** cambiar a la vez `app/globals.css`, `lib/utils.ts` (la lista de tokens de tailwind-merge), este archivo y `.impeccable/design.json` cuando cambie un token.

### Don't:
- **Don't** escribir hex, `rgb()` ni colores arbitrarios (`bg-[#...]`) en componentes.
- **Don't** usar el morado como fondo de sección, en el botón principal ni en párrafos.
- **Don't** usar degradados de color ni texto con degradado.
- **Don't** poner etiquetas o antetítulos encima de los titulares, ni números de sección decorativos.
- **Don't** usar glassmorphism, desenfoques decorativos ni sombras en tarjetas.
- **Don't** poner barras de color en un solo lado de una caja.
- **Don't** añadir familias tipográficas ni pesos fuera de la lista (Inter 400/500/600, Schibsted Grotesk 600/620/650).
- **Don't** usar los tamaños genéricos de Tailwind (`text-sm`, `text-xl`…) en código nuevo; existen solo por compatibilidad con `components/ui`.
- **Don't** usar monoespaciada como adorno "técnico"; solo para código, datos o medidas.
- **Don't** usar emoji ni caracteres Unicode como iconos; los iconos salen de `lucide-react`, con un solo grosor de trazo.
- **Don't** publicar cifras, testimonios ni clientes sin verificar (ver PRODUCT.md › Evidence on Hand).
