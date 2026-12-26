<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Mindware Labs · portada

La propuesta contiene la portada, en `app/page.tsx`, y un artículo por proyecto, en `app/proyectos/[slug]/page.tsx`. [DESIGN.md](DESIGN.md) reúne el alcance, el sistema visual, el comportamiento esperado, la instalación y las pruebas.

## Criterios de implementación

1. Mantener un único `h1`, el fondo de estudio claro, el logo original y una acción sólida en amatista. El menú y el pie enlazan las cuatro secciones de `components/home/sections.ts`. El botón del hero lleva a la sección de contacto, cuyo formulario es una demostración: solo `lib/contact/submit.ts` sabe cómo se envía.
2. Resolver el idioma en el servidor. Mantener los textos en `lib/translations.ts`, `lib/projects/`, `lib/faq/` y `lib/contact/` y revisar `/?lang=es` y `/?lang=en` con igual prioridad. Usar solo datos verificados.
3. Usar Geist en la interfaz y Newsreader Italic en la segunda frase de los títulos y en la que abre un artículo o una respuesta. Reservar Space Mono para datos y código. Centralizar los colores y medidas comunes en `app/globals.css`. Documentar los cambios de diseño en `DESIGN.md`.
4. Componer la página con componentes de servidor. Limitar el código de cliente a navegación, botón, cerebro, muro de proyectos, preguntas frecuentes, contacto y pie de página. Mantener la carga diferida de las escenas WebGL y la alternativa estática. Reutilizar `components/ui/button.tsx` para los controles principales y Lucide para el menú.
5. Conservar contraste WCAG AA, foco visible, controles de al menos 44 × 44 px y compatibilidad con movimiento reducido. Probar teclado, ratón, móvil vertical y horizontal. No introducir degradados de texto, etiquetas decorativas ni cifras sin verificar.
6. Ejecutar `npm run lint`, `npm run build` y las pruebas de `DESIGN.md` antes de entregar. Si cambia el modelo, su pose o los shaders, revisar el póster y las máscaras contra la escena.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
