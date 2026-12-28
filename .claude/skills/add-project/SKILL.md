---
name: add-project
description: Añade un caso a la sección Proyectos de la web de Mindware Labs, con textos en dos idiomas, pantallas anónimas y página propia. Usar cuando se pida publicar, añadir o sustituir un proyecto o caso.
---

# Añadir un proyecto

El caso debe ser cierto y anónimo. Las afirmaciones salen de leer el código actual del sistema, no de su documentación, que suele estar atrasada.

1. **Hechos.** Localizar en el repositorio del cliente las funciones que se van a contar. Trabajar en solo lectura. Si algo no aparece en el código, preguntarlo o dejarlo fuera.
2. **Pantallas.** Levantar una copia fuera del repositorio del cliente, con datos inventados y sin conexión a sus servicios. Cambiar nombre, logo y color de marca. Capturar en proporción 8:5, a 3840 × 2400 píxeles, y, si la versión móvil está bien resuelta, a 390 × 844 con densidad 2.
3. **Anonimato.** Revisar cada captura ampliada: menús, columnas, dominios, correos y proveedores. Recortar o sustituir lo que identifique al cliente o a su sector.
4. **Archivos.** Guardar los PNG como `<slug>-web.png` (3840 × 2400) y, si hay móvil, `<slug>-phone.png` (390 × 844 a densidad 2). `node scripts/projects/assets.mjs <carpeta>` genera los AVIF y WebP. Registrarlos en `components/home/projects/shots.ts`.
5. **Textos.** Añadir clave, `slug` y dirección a `lib/projects/routes.ts`, y el contenido a `lib/projects/es.ts` y `en.ts`. Sin dirección, el proyecto se presenta como sistema interno, por módulos.
6. **Pruebas.** Ajustar el número de módulos en `tests/project-pages.test.mjs` si es un sistema interno.

Al terminar, indicar qué se cambió en las pantallas y recordar que su publicación depende de la aprobación del cliente.
