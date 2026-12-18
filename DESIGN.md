---
name: Mindware Labs
description: Sitio del estudio de ingeniería de software Mindware Labs. Tinta como color principal y el morado de marca como secundario, sobre fondo claro.
colors:
  background: "#FFFFFF"
  foreground: "#1E1B22"
  card: "#FFFFFF"
  primary: "#1E1B22"
  primary-hover: "#302C35"
  primary-foreground: "#FFFFFF"
  secondary: "#7A3A8E"
  secondary-hover: "#522566"
  secondary-foreground: "#FFFFFF"
  secondary-soft: "#F8EDFB"
  secondary-soft-hover: "#EADFF0"
  secondary-soft-foreground: "#522566"
  secondary-border: "#EADFF0"
  secondary-border-hover: "#D9B8E6"
  muted: "#F5F4F7"
  muted-foreground: "#5B5563"
  subtle-foreground: "#716C79"
  accent: "#7A3A8E"
  accent-hover: "#522566"
  accent-foreground: "#FFFFFF"
  border: "#DDDAE1"
  border-strong: "#C4C0CA"
  input: "#958F9C"
  ring: "#7A3A8E"
  selection: "#D9B8E6"
  success: "#2E7D5B"
  success-soft: "#EFFBF4"
  success-border: "#BDE4CF"
  warning: "#875814"
  warning-soft: "#FFF6EC"
  warning-border: "#EFD4B6"
  error: "#B3261E"
  error-soft: "#FFF4F1"
  error-border: "#F9CDC7"
  info: "#7A3A8E"
  info-soft: "#F5F4F7"
  info-border: "#DDDAE1"
typography:
  display:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.6rem + 2.4vw, 4rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 1.4rem + 2vw, 3.25rem)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.3125rem, 1.15rem + 0.7vw, 1.75rem)"
    fontWeight: 500
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.04rem + 0.36vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.005em"
  body-sm:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "0em"
  caption:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.005em"
  data:
    fontFamily: "Space Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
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
    padding: "0 18px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-disabled:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.subtle-foreground}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 18px"
  button-secondary-hover:
    backgroundColor: "{colors.secondary-hover}"
  button-soft:
    backgroundColor: "{colors.secondary-soft}"
    textColor: "{colors.secondary-soft-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 18px"
  button-soft-hover:
    backgroundColor: "{colors.secondary-soft-hover}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 18px"
  button-destructive:
    backgroundColor: "transparent"
    textColor: "{colors.error}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 18px"
  button-sm:
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    height: "36px"
    padding: "0 14px"
  button-lg:
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    height: "52px"
    padding: "0 22px"
  alert-success:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: "16px"
  alert-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: "16px"
  alert-error:
    backgroundColor: "{colors.error-soft}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: "16px"
  alert-info:
    backgroundColor: "{colors.info-soft}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: "16px"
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

Un documento técnico impreso en tinta y revisado a mano. Todo lo estructural, desde el texto y los titulares hasta los bordes y los tramos oscuros, es tinta sobre papel claro. El morado de Mindware Labs es la segunda tinta, la del revisor, que marca dónde actuar: es el color secundario de la marca y aparece en la acción de conversión (agendar la llamada), en las acciones secundarias, en lo seleccionado, en los enlaces y en el foco. Acompaña a la tinta y nunca ocupa el fondo.

La claridad manda sobre la impresión. El sitio le habla a quien decide la compra de software en su empresa, en inglés y en español, y tiene que leerse en una oficina de día, en un portátil o en el móvil entre reuniones: por eso es claro, de alto contraste y con una jerarquía que se entiende sin leer. Los tramos oscuros dan ritmo y peso a los momentos que lo merecen; no son un modo oscuro.

Se rechaza de forma explícita el sitio anterior: fondos ciruela, nebulosas y auroras animadas, texto con degradado brillante y etiquetas en pastilla sobre los titulares. También se rechaza el exceso de morado: el morado deja de ser el color principal y del fondo, y pasa a ser el secundario (decisión del 2026-12-17).

**Key Characteristics:**
- Tinta casi negra (#1E1B22) como color principal: texto, titulares, botón principal (`default`) y tramos oscuros.
- Morado de marca como color secundario: la acción de conversión (agendar la llamada), botones secundarios, seleccionados, enlaces y foco. Nunca como fondo.
- Fondo blanco con superficies hundidas en gris tinta muy claro; ningún gris neutro puro.
- Space Grotesk en todo (titulares, texto, botones y navegación); Space Mono solo para datos, medidas y código.
- Plano: bordes y capas tonales; una única sombra, reservada para lo que flota.
- Contraste WCAG AA verificado en cada par de colores, en claro y en oscuro.

## Colors

Dos tintas: los neutros teñidos con el tono de la tinta de marca hacen el trabajo principal y el morado de marca es el color secundario. Los estados (éxito, alerta, error) son la única otra familia de color.

### Primary

- **Tinta** (#1E1B22, `ink-900`, el INK de la guía de marca): texto principal (`foreground`), botón principal (`primary`) y fondo de los tramos oscuros. Su hover es **Grafito** (#302C35, `ink-800`, `primary-hover`).
- **Blanco** (#FFFFFF): fondo de página (`background`), tarjetas (`card`) y texto sobre tinta (`primary-foreground`).

### Secondary

El morado de marca es el color secundario. Tiene dos familias de roles: `secondary` para los rellenos (botón de conversión y secundario sólido, botón `soft`, chips y estados seleccionados) y `accent` para el morado de línea (texto morado, subrayado de enlaces, foco y marcadores finos).

- **Amatista** (#7A3A8E, `plum-500`, el AMETHYST de marca): `secondary` (relleno del botón `secondary`, el de la acción de conversión, con texto blanco), `accent`, `ring` e `info`.
- **Morado Mindware** (#522566, `plum-700`, el PURPLE de marca): `secondary-hover`, `secondary-soft-foreground` y `accent-hover`.
- **Niebla** (#F8EDFB, `plum-50`, MIST): `secondary-soft`, fondo del botón `soft` y de lo seleccionado.
- **Lavanda** (#EADFF0, `plum-100`, LAVENDER): `secondary-border` y `secondary-soft-hover`.
- **Lila** (#D9B8E6, `plum-200`): `secondary-border-hover` y selección de texto (`selection`).
- **Amatista clara** (#9451AA, `plum-450`): `secondary` en los tramos oscuros, donde `plum-500` se queda en 2.3:1 sobre la tinta.

### Neutral

Rampa `ink`, con el matiz 305 de la tinta de marca y croma que se apaga hacia los extremos:

| Paso | Hex | Rol principal |
|---|---|---|
| ink-25 | #FAFAFC | Texto principal en tramos oscuros |
| ink-50 | #F5F4F7 | `muted` e `info-soft`: superficie hundida, secciones alternas |
| ink-100 | #EBE9EE | `primary-hover` en oscuro |
| ink-200 | #DDDAE1 | `border` e `info-border` |
| ink-300 | #C4C0CA | `border-strong`; texto secundario en oscuro |
| ink-350 | #A19CA8 | Texto tenue en oscuro |
| ink-400 | #958F9C | `input`: borde de campos (3.14:1) |
| ink-500 | #716C79 | `subtle-foreground`: placeholder y notas |
| ink-600 | #5B5563 | `muted-foreground`: texto secundario (el SLATE de marca); `border-strong` en oscuro |
| ink-700 | #443E4B | `border` e `info-border` en oscuro |
| ink-800 | #302C35 | `primary-hover`; tarjetas y `muted` en oscuro |
| ink-850 | #26232A | `info-soft` en oscuro |
| ink-900 | #1E1B22 | `foreground`, `primary`, fondo oscuro (el INK de marca) |
| ink-950 | #100E13 | Velo de los diálogos |

Rampa `plum`: 50 #F8EDFB · 100 #EADFF0 · 200 #D9B8E6 · 300 #C190D5 · 400 #AD74C3 · 450 #9451AA · 500 #7A3A8E · 700 #522566 · 900 #3D1A4E. Los pasos 50, 100, 400, 500 y 700 son la paleta oficial; 200, 300, 450 y 900 son tintes de ella. El secundario suave en oscuro usa tonos propios de croma contenido (ver Tramos oscuros).

### Estados

| Estado | Texto / icono | Fondo suave | Borde | En oscuro (texto · fondo · borde) |
|---|---|---|---|---|
| Éxito (`success`) | #2E7D5B | #EFFBF4 | #BDE4CF | #79CCA4 · #18251E · #224937 |
| Alerta (`warning`) | #875814 | #FFF6EC | #EFD4B6 | #F2B772 · #282016 · #523A1D |
| Error (`error`, alias `destructive`) | #B3261E | #FFF4F1 | #F9CDC7 | #EF8070 · #2B1E1C · #59342F |
| Información (`info`) | #7A3A8E (`plum-500`) | #F5F4F7 (`ink-50`) | #DDDAE1 (`ink-200`) | #C190D5 · #26232A · #443E4B |

Construcción: el fondo suave está a L 97.7% y el borde a L 88.5% en oklch, con el matiz del estado y croma bajo; en oscuro, a L 25% y L 37% (croma 0.022 y 0.055), dos puntos sobre la tinta. Así se leen como avisos teñidos y no como bloques de color. Información es neutra: el morado solo llega a su icono, para no convertir el acento en un estado más.

El WARNING de la guía de marca (#B7791F) no se usa en la web: como texto sobre blanco se queda en 3.6:1. #875814 es su variante accesible.

### Tramos oscuros

Una sección con `className="dark"` remapea todos los roles; el marcado de dentro no cambia. Valores en oscuro: `background` ink-900 · `card` y `muted` ink-800 · `foreground` ink-25 · `muted-foreground` ink-300 · `subtle-foreground` ink-350 · `primary` ink-25 con texto ink-900 y hover ink-100 · `secondary` plum-450 con texto blanco y hover plum-500 · `secondary-soft` #321F38 con hover #3E2745, texto plum-200 y borde #5F3C69 (hover #754A82) · `accent` plum-300 con texto ink-900 y hover plum-200 · `info-soft` ink-850 · `border` ink-700 · `border-strong` ink-600 · `input` ink-500 · `ring` plum-200 · `selection` plum-700 con texto blanco.

### Sistema de tres colores del hero

Decisión del equipo (2026-12-17; detalle en [HERO.md](HERO.md) › 1.1). El hero de la home se construye con tres colores y nada más: uno de fondo, uno de estructura y un solo acento. El acento señala porque todo lo demás es neutro; si aparece en muchos sitios, deja de señalar. No se crea ningún token: los tres salen de roles que ya existen.

| Papel | Color | Rol | Peso aproximado | Dónde va |
|---|---|---|---|---|
| Fondo | Papel #F5F4F7 | `muted` (`ink-50`) | 60% | Fondo de la sección y de la imagen |
| Estructura | Tinta #1E1B22 | `foreground` (`ink-900`) | 30% | Titular, frase de prueba y placas oscuras del objeto |
| Acento | Amatista #7A3A8E | `secondary` / `accent` (`plum-500`) | 10% | Solo en dos puntos: la placa amatista del objeto y el botón de la llamada |

- **El acento va en la acción.** Así el ojo va del objeto al botón por el mismo color. El botón es `Button` `secondary`, tamaño `lg`. En ningún otro punto del hero hay morado; el contorno de foco es morado por sistema y no cuenta.
- **El titular no lleva morado.** Primera línea en `foreground` y segunda en `muted-foreground`.
- **No cuentan como colores** el blanco (placa de cerámica y texto sobre el acento) y el gris #5B5563 (`muted-foreground`): son tonos del papel y de la tinta. El logo usa el tono oscuro del mismo morado (#522566), que es también el hover del acento.

Contraste calculado (WCAG 2.2): blanco sobre amatista (botón en reposo), 7.4:1; blanco sobre #522566 (botón en hover), 11.6:1; amatista sobre el papel, 6.8:1; tinta sobre el papel, 15.5:1; gris sobre el papel (segunda línea del titular), 6.6:1.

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
| `secondary-foreground` sobre `secondary` / `secondary-hover` (botón `secondary`) | 7.4 / 11.6 | 5.2 / 7.4 |
| `secondary` (relleno) sobre `background` | 7.4 | 3.3 |
| `secondary-soft-foreground` sobre `secondary-soft` / `secondary-soft-hover` (botón `soft`) | 10.2 / 9.0 | 8.6 / 7.6 |
| Deshabilitado: `subtle-foreground` sobre `muted` | 4.7 | 5.1 |
| Destructivo en hover: `error` sobre `error` al 8% | 5.8 | 5.7 |
| `input` (borde) sobre `background` | 3.1 | 3.3 |
| `ring` sobre `background` | 7.4 | 9.7 |
| Estados: texto sobre el fondo de página / sobre su fondo suave | éxito 5.0 / 4.7 · alerta 6.1 / 5.7 · error 6.5 / 6.1 | éxito 8.9 / 8.3 · alerta 9.6 / 9.0 · error 6.5 / 6.1 |
| Cuerpo de alerta (tinta al 80%) sobre cualquier fondo de estado | 8.5–8.6 | 10.0–10.3 |
| Texto sobre `selection` | 9.7 | 11.6 |

### Named Rules

**La regla de la tinta.** Todo lo estructural es tinta: texto, titulares, botón principal (`default`), iconos, bordes y tramos oscuros. El morado aparece cuando algo convierte, es secundario, está seleccionado o señala; si no, es tinta.

**La regla del secundario.** El morado es el color secundario: acompaña a la tinta y nunca la sustituye en lo estructural. Va en el botón `secondary` (sólido) y en el `soft` (suave), en chips y estados activos o seleccionados, en enlaces, foco y selección de texto, en el icono de información, en marcadores pequeños y en el logo. La acción de conversión del sitio (agendar la llamada) va en `secondary` y es la única acción sólida de su vista: el resto de acciones de esa vista va en `soft`, contorno, fantasma o enlace (decisión del 2026-12-17). En las vistas sin esa acción, `default` (tinta) es el botón principal y hay como mucho un primario y un secundario sólido por grupo de acciones. Prohibido: fondos de sección morados, titulares y párrafos en morado, y degradados.

**La regla de la paleta cerrada.** La paleta por defecto de Tailwind está desactivada (`--color-*: initial`): `bg-gray-500` o `text-purple-600` no existen. Los componentes usan roles (`bg-primary`, `text-muted-foreground`) y nunca hex ni valores arbitrarios de color. Las primitivas (`ink-*`, `plum-*`) solo aparecen en `app/globals.css` y en casos sin rol equivalente.

## Typography

**Fuente única de texto y titulares:** Space Grotesk (Google Fonts, licencia OFL; variable 300–700, con `latin-ext`; respaldo ui-sans-serif, system-ui). Grotesca geométrica, ancha y de x alta, con un punto técnico que encaja con un estudio de software sin caer en el disfraz. Hace todo el trabajo: titulares (display, headline, title), texto corrido, botones, etiquetas y navegación. Los titulares van a 500: a 600 o más se empasta.

**Fuente de datos:** Space Mono (Google Fonts, OFL; 400). Solo para datos, medidas y código: cifras, dimensiones, valores de tokens y fragmentos de código, siempre con `tabular-nums` (lo pone la utilidad `text-data`). También es la familia de `code`, `kbd` y `pre`. No es un adorno: nunca en etiquetas, antetítulos ni titulares, y no se inventan cifras para usarla.

Decisión del equipo (2026-12-17): Space Grotesk y Space Mono sustituyen a la pareja tipográfica anterior.

Las dos se cargan con `next/font/google` en `app/layout.tsx`, que las autoaloja en el build (ninguna petición a Google en producción), y llegan como `--font-space-grotesk` y `--font-space-mono`, expuestas en Tailwind como `font-sans` y `font-display` (Space Grotesk) y `font-mono` (Space Mono). Space Mono no se precarga: casi ninguna página la usa. Mientras llegan, `next/font` pinta un respaldo automático con las métricas ajustadas a cada fuente (`Space Grotesk Fallback`, `Space Mono Fallback`), para que el texto no salte; no se escriben respaldos a mano.

### Hierarchy

Cada rol es una utilidad (`text-display`, `text-body`…) que fija tamaño, interlineado, tracking y peso a la vez. Los roles display, headline y title van con `font-display`; los `h1`–`h3` ya la heredan. `text-data` añade además la familia (Space Mono) y las cifras tabulares.

| Rol | Utilidad | Fuente y peso | Tamaño 375px → 1440px | Interlineado | Tracking | Uso |
|---|---|---|---|---|---|---|
| **Display** | `text-display` | Space Grotesk 500 | 40 → 60px (tope 64) | 1.02 | −0.04em | El titular del hero. Uno por página, en el `h1`. Contenido a propósito: en el hero manda la imagen |
| **Headline** | `text-headline` | Space Grotesk 500 | 30 → 52px | 1.08 | −0.03em | Título de sección (`h2`) |
| **Title** | `text-title` | Space Grotesk 500 | 21 → 28px | 1.22 | −0.02em | Títulos de bloque y tarjeta (`h3`) |
| **Lead** | `text-lead` | Space Grotesk 400 | 18 → 21px | 1.5 | −0.01em | Párrafo de entrada bajo un titular |
| **Body** | `text-body` | Space Grotesk 400 | 16px | 1.6 | −0.005em | Texto corrido (por defecto en `body`) |
| **Body sm** | `text-body-sm` | Space Grotesk 400 | 14px | 1.55 | 0 | Texto secundario denso, notas de tarjeta |
| **Label** | `text-label` | Space Grotesk 500 | 15px | 1.25 | 0 | Botones, navegación, etiquetas de campo |
| **Caption** | `text-caption` | Space Grotesk 400 | 13px | 1.45 | 0.005em | Metadatos, pies, letra pequeña (en `muted-foreground`) |
| **Data** | `text-data` | Space Mono 400 | 14px | 1.5 | 0 | Cifras, medidas, valores de tokens y código, con `tabular-nums` |

Pesos permitidos: Space Grotesk 400 y 500, y 600 solo en el título de los avisos (`AlertTitle`); Space Mono 400. Mayúsculas y minúsculas de frase en titulares; nada en mayúsculas sostenidas.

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

**Movimiento** (tokens de apoyo): curva de salida `ease-out` = `cubic-bezier(0.23, 1, 0.32, 1)` y `ease-in-out` = `cubic-bezier(0.77, 0, 0.175, 1)`. Duraciones: 150ms para hover y pulsación, 200ms para piezas pequeñas (popover, tooltip), 300ms para paneles y hasta 500ms para entradas. Pulsación: `scale(0.97)`. Toda animación respeta `prefers-reduced-motion`.

## Shapes

Esquinas suavemente redondeadas, en eco de los nodos circulares del logo. Escala: `rounded-md` 6px (controles diminutos), `rounded-lg` 8px (botones y campos, el radio de la guía de marca), `rounded-xl` 12px (tarjetas y paneles), `rounded-2xl` 16px (imagen grande y paneles destacados) y `rounded-full` (etiquetas, avatares e indicadores). Bordes siempre de 1px y en un rol de borde.

**La regla del borde completo.** Nunca una barra de color en un solo lado de una caja (borde lateral, sombra interior o pseudoelemento). Para destacar, borde completo, tinte de fondo o un icono.

## Components

### Buttons

Implementados en `components/ui/button.tsx`. Firmes, con 8px de radio y anatomía compartida: todas las variantes llevan un borde de 1px (transparente cuando no se ve), así que a igual tamaño miden exactamente lo mismo, y el peso es siempre Space Grotesk 500.

**Tamaños**

| Tamaño | Alto | Relleno horizontal | Del lado del icono | Texto | Icono | Separación | Radio |
|---|---|---|---|---|---|---|---|
| `xs` | 28px | 10px | 8px | `text-caption` 13px | 14px | 4px | 6px |
| `sm` | 36px | 14px | 10px | `text-body-sm` 14px | 14px | 6px | 8px |
| `default` | 44px | 18px | 14px | `text-label` 15px | 16px | 8px | 8px |
| `lg` | 52px | 22px | 18px | `text-body` 16px | 18px | 10px | 8px |
| `icon-sm` · `icon` · `icon-lg` | 36 · 44 · 52px, cuadrados | — | — | — | 16 · 16 · 18px | — | 8px |

El relleno horizontal es ~0.4 × el alto. Del lado de un icono se recortan 4px (marca el icono con `data-icon="inline-start"` o `"inline-end"`) para compensar el hueco óptico. `xs` e `icon-xs` (28px) quedan por debajo del objetivo táctil: solo en zonas densas de escritorio.

**Variantes**

| Variante | Reposo | Hover | Uso |
|---|---|---|---|
| `default` (primario) | `primary`, texto `primary-foreground` | `primary-hover` | La acción principal de las vistas sin acción de conversión. Una por vista; ninguna en la vista que tiene la acción de conversión |
| `secondary` | `secondary` (morado de marca), texto `secondary-foreground` | `secondary-hover` | La acción de conversión (agendar la llamada), sola como acción sólida de su vista. En las vistas sin ella, la segunda acción junto al primario, como mucho una por grupo de acciones |
| `soft` | `secondary-soft`, texto `secondary-soft-foreground`, borde `secondary-border` | `secondary-soft-hover`, borde `secondary-border-hover` | Acciones secundarias repetidas o de menos peso (en tarjetas, listas, filtros) |
| `outline` | Transparente, borde `border-strong` | Tinta al 6% (`bg-foreground/6`) | Acciones terciarias y barras de herramientas |
| `ghost` | Transparente | Tinta al 6% | Cancelar; acciones dentro de otros componentes |
| `destructive` | Transparente, texto `error`, borde `error-border` | `error` al 8% | Acciones irreversibles, siempre con confirmación |
| `link` | Texto `foreground` con subrayado `accent` de 1px, sin alto ni relleno | Texto `accent` | Acciones que se leen como enlace |

La acción de conversión va en morado sólido y es la única acción sólida de su vista: así la acción que más le importa al sitio es la primera que se ve y el ojo la encuentra sin buscar (decisión del 2026-12-17). En las vistas sin esa acción manda la tinta: `default` es la acción principal y el morado la acompaña como secundario, sin competir con ella. `soft` es la versión de menos peso del secundario. Los hovers con tinta al 6% funcionan sobre cualquier superficie (`background`, `muted`, `card` y tramos oscuros).

**Estados**

- **Foco (teclado):** contorno sólido de 2px en `ring` con 2px de separación. No se quita sin un sustituto igual de visible.
- **Pulsado:** `scale(0.97)` en 150ms con `ease-out`, solo sin `prefers-reduced-motion`. El enlace no escala.
- **Deshabilitado:** sin opacidad, con tonos propios. Las variantes rellenas pasan a fondo `muted` y texto `subtle-foreground`; contorno y destructivo, a borde `border` y texto `subtle-foreground`; fantasma y enlace, a texto `subtle-foreground`. Sin eventos de puntero. Igual con `disabled` que con `aria-disabled` (enlaces con `asChild`).
- **Cargando** (`loading`): conserva el ancho y el color de la variante, oculta la etiqueta, centra un `LoaderCircle` girando, deshabilita el botón y marca `aria-busy`. No aplica con `asChild`.
- **Inválido** (`aria-invalid`): borde `error` y halo `error` al 20%.
- **Micro-interacción:** un icono final (`data-icon="inline-end"`) avanza 2px en hover. Color, borde y escala transicionan en 150ms. El hover solo existe con puntero fino (`@media (hover: hover)`, el comportamiento de `hover:` en Tailwind v4).

### Inputs

Implementados en `components/ui/input.tsx`. 44px de alto, 8px de radio, fondo `background`, borde `input` (3:1), texto `text-body` (16px, que además evita el zoom de iOS) y placeholder en `subtle-foreground`. Foco: borde `ring` más halo `ring` al 50%. Error (`aria-invalid`): borde `error`. Deshabilitado: 50% de opacidad.

### Cards

Fondo `card`, borde `border`, `rounded-xl` y relleno de 24px (`p-6`). Sin sombra. Nunca una tarjeta dentro de otra.

### Links

En texto corrido, el enlace mantiene el color del texto con subrayado de 1px en `accent` y separación de 0.2em; en hover, el texto pasa a `accent`.

### Alerts

Implementadas en `components/ui/alert.tsx`: `Alert` (`variant`: `info` por defecto, `success`, `warning` o `error`), `AlertTitle`, `AlertDescription` y `AlertActions`.

**Anatomía.** Rejilla con un icono de 20px y el texto, separados 12px; relleno de 16px, `rounded-xl` y borde de 1px. Título en `text-label` con peso 600, `foreground` e interlineado de 20px, centrado con el icono. Cuerpo en `text-body-sm` con la tinta al 80% (`text-foreground/80`), 4px bajo el título: así toma el matiz del fondo y no queda un gris ajeno. Acciones con botones `sm`, 12px bajo el cuerpo.

| Variante | Icono (lucide) | Fondo | Borde | Icono en |
|---|---|---|---|---|
| `success` | `CircleCheck` | `success-soft` | `success-border` | `success` |
| `warning` | `TriangleAlert` | `warning-soft` | `warning-border` | `warning` |
| `error` | `OctagonAlert` | `error-soft` | `error-border` | `error` |
| `info` | `Info` | `info-soft` (neutro) | `info-border` (neutro) | `info` (morado) |

**Reglas.**
- El color pleno solo va en el icono; título y cuerpo van en tinta. Cada estado tiene una forma de icono distinta (círculo con check, triángulo, octógono, círculo con i), así que el estado no depende solo del color.
- `info` es neutra: el morado se queda en el icono y no se convierte en un estado más.
- Sin `role` por defecto. Usa `role="alert"` para un error que aparece tras una acción y `role="status"` para una confirmación; un aviso estático no lleva rol.
- `icon={null}` quita el icono; cualquier otro nodo lo sustituye.
- Nunca una barra de color en un lateral (ver La regla del borde completo).

### Focus, selection and browser surfaces

Foco global con `:focus-visible`: contorno de 2px en `ring` y 2px de separación. Selección de texto en `selection`. Cursor de texto y controles nativos (`caret-color`, `accent-color`) en `accent`. Barra de desplazamiento en `ink-300` (`ink-600` en oscuro).

### Pendientes

`components/ChatbotWidget.tsx` conserva colores del diseño anterior (hex de ciruela y degradado) y no está montado. Hay que pasarlo a roles antes de volver a usarlo. Hay una cabecera discreta, solo con el logo (sin botón de idioma ni de acción: la acción de la vista es la del hero), en `components/site/SiteHeader.tsx`. En esta versión el idioma se elige por la URL (`?lang=es` o `?lang=en`); es provisional y la app final tendrá su propio selector (decisión del 2026-12-17; ver PRODUCT.md › Users). La navegación completa y el pie de página todavía no existen.

## Do's and Don'ts

### Do:
- **Do** usar siempre roles semánticos (`bg-background`, `text-muted-foreground`, `bg-primary`, `border-border`) en componentes y páginas.
- **Do** usar las utilidades de rol tipográfico (`text-display`, `text-headline`, `text-title`, `text-lead`, `text-body`, `text-body-sm`, `text-label`, `text-caption`, `text-data`) en todo código nuevo.
- **Do** maquetar con `page-container`, `page-grid`, `py-section`, `px-gutter` y `gap-grid`.
- **Do** marcar los tramos oscuros con `className="dark"` y dejar que los roles se remapeen solos.
- **Do** poner la acción de conversión (agendar la llamada) en `Button` `secondary` y dejarla como única acción sólida de su vista. En las vistas sin ella, mantener una sola acción principal (`default`, en tinta) por vista y usar el morado (`secondary` o `soft`) para las secundarias.
- **Do** usar `Button` y `Alert` de `components/ui` para acciones y avisos, en lugar de recrear sus estilos a mano.
- **Do** comprobar el contraste de cualquier par nuevo (4.5:1 en texto y 3:1 en bordes de campo y foco) antes de añadirlo.
- **Do** probar cada pantalla en inglés y en español, a 375px y en escritorio.
- **Do** cambiar a la vez `app/globals.css`, `lib/utils.ts` (la lista de tokens de tailwind-merge), este archivo y `.impeccable/design.json` cuando cambie un token.

### Don't:
- **Don't** escribir hex, `rgb()` ni colores arbitrarios (`bg-[#...]`) en componentes.
- **Don't** usar el morado como fondo de sección, en titulares ni en párrafos.
- **Don't** usar degradados de color ni texto con degradado.
- **Don't** poner etiquetas o antetítulos encima de los titulares, ni números de sección decorativos.
- **Don't** usar glassmorphism, desenfoques decorativos ni sombras en tarjetas.
- **Don't** poner barras de color en un solo lado de una caja.
- **Don't** atenuar con opacidad un control deshabilitado.
- **Don't** poner la acción de conversión en tinta ni acompañarla de otra acción sólida (`default` u otro `secondary`) en la misma vista.
- **Don't** añadir familias tipográficas ni pesos fuera de la lista (Space Grotesk 400/500 y 600 en `AlertTitle`, Space Mono 400).
- **Don't** usar los tamaños genéricos de Tailwind (`text-sm`, `text-xl`…) en código nuevo; existen solo por compatibilidad con `components/ui`.
- **Don't** usar Space Mono como adorno "técnico" (etiquetas, antetítulos, titulares, botones); solo para datos, medidas y código, y sin inventar cifras para usarla.
- **Don't** usar emoji ni caracteres Unicode como iconos; los iconos salen de `lucide-react`, con un solo grosor de trazo.
- **Don't** publicar cifras, testimonios ni clientes sin verificar (ver PRODUCT.md › Evidence on Hand).
