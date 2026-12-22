---
paths:
  - "components/motion/**"
  - "components/home/Opening.tsx"
  - "components/home/Navigation.tsx"
  - "components/home/light.module.css"
  - "components/projects/gallery.module.css"
  - "components/sections/process.module.css"
---

# Movimiento

`Motion.tsx` es el único lugar con GSAP y Lenis. Las secciones declaran atributos: `data-rise` (titular por palabras), `data-ink` (texto que se entinta), `data-dive` (entrada en el cerebro), `data-stack` (paneles apilados), `data-piece` (pieza que se incorpora), `data-steps` (avance del proceso), `data-gallery` (recorrido horizontal), `data-expand` (fondo que se abre) y `data-sign` (firma del pie).

- `scenes.ts` guarda las cuentas que comparten GSAP, la cabecera y las partículas: el tramo de la inmersión, la apertura del portal y la posición real de los elementos `sticky`.
- Cada fondo declara su nombre en `data-ground` (`soft`, `tint`, `orchid`, `amethyst`, `night` o vacío para el base) y la cabecera lo adopta. Los colores de cada nombre están en `hero.module.css`. Si no coinciden, se ve una franja.
- Un elemento `sticky` crea contexto de apilamiento. Por eso el fondo del hero va en una capa aparte: dentro, taparía el lienzo de partículas.
- Animar una variable CSS en una sección recalcula todo su contenido. Animar la propiedad en un elemento propio.

- El contenido parte visible y la animación se añade. Así la página se lee aunque el código no llegue.
- Lenis y el recorrido horizontal son solo para escritorio con puntero fino. En táctil, el desplazamiento nativo responde mejor.
- La galería usa `position: sticky` y `transform` en lugar del anclaje de ScrollTrigger, que altera el documento y salta al redimensionar.
- ScrollTrigger lee la posición en cada fotograma y fuerza el recálculo de todo estilo pendiente. Por eso las animaciones CSS infinitas se pausan fuera de pantalla (`data-away` en el hero) y la cabecera guarda sus medidas y escribe solo cuando algo cambia.
- Todo se crea dentro de `gsap.matchMedia` y se revierte al salir.

Referencia en local, a 1440 × 900 con la CPU cuatro veces más lenta: unos 18 ms de media por sección, p95 de 19 a 34 ms, CLS 0. Volver a medir tras cambiar algo de esta zona.
