---
paths:
  - "lib/translations.ts"
  - "lib/landing.ts"
  - "lib/demos.ts"
  - "lib/projects/**"
  - "components/home/projects/**"
  - "lib/faq/**"
  - "lib/contact/**"
  - "public/media/projects/**"
---

# Textos y proyectos

[PRODUCT.md](../../PRODUCT.md) fija la voz y qué se puede afirmar. Los dos idiomas comparten el mismo tipo, así que TypeScript avisa si falta una traducción.

Los casos describen funciones que existen en el código del sistema, no resultados que nadie midió. Para añadir uno, usar la skill `add-project`.

Las pantallas son la interfaz real con datos inventados y otra marca. Antes de añadir una, revisarla ampliada: menús, columnas, dominios y correos también delatan al cliente. La nota bajo la imagen dice qué se cambió.

En un teléfono el muro enseña la captura móvil del proyecto. Si no la hay, un recorte vertical (`close` en `shots.ts`, `closeUps` en `scripts/projects/assets.mjs`).

Los ejemplos de servicios (`components/sections/demos`) son HTML que funciona. Todo lo que parezca un control tiene que responder.
