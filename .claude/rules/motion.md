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

`Motion.tsx` es el único lugar con GSAP y Lenis. Las secciones declaran atributos: `data-rise` (titular por palabras), `data-ink` (texto que se entinta), `data-steps` (avance del proceso) y `data-gallery` (recorrido horizontal).

- El contenido parte visible y la animación se añade. Así la página se lee aunque el código no llegue.
- Lenis y el recorrido horizontal son solo para escritorio con puntero fino. En táctil, el desplazamiento nativo responde mejor.
- La galería usa `position: sticky` y `transform` en lugar del anclaje de ScrollTrigger, que altera el documento y salta al redimensionar.
- ScrollTrigger lee la posición en cada fotograma y fuerza el recálculo de todo estilo pendiente. Por eso las animaciones CSS infinitas se pausan fuera de pantalla (`data-away` en el hero) y la cabecera guarda sus medidas y escribe solo cuando algo cambia.
- Todo se crea dentro de `gsap.matchMedia` y se revierte al salir.

Referencia en local, a 1440 × 900 con la CPU cuatro veces más lenta: 17–20 ms de media por sección, p95 de 33 ms, CLS 0. Volver a medir tras cambiar algo de esta zona.
