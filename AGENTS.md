<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Trabajo de interfaz en Mindware Labs

## Qué guía consultar

- El hero y la cabecera de la portada se están rehaciendo desde cero, partiendo de la implementación actual en `components/home/`. Dentro de ese tramo pueden apartarse de los valores generales de [DESIGN.md](DESIGN.md). Las decisiones nuevas se documentan a medida que se toman.
- [PRODUCT.md](PRODUCT.md) recoge el público, el posicionamiento, la voz, los destinos disponibles y los datos verificados.
- [DESIGN.md](DESIGN.md) documenta los componentes y estilos compartidos. Los valores implementados y las muestras de `/design-system` sirven como referencia.
- El elemento visual del hero está pendiente de decisión; `components/home/HeroPlaceholder.tsx` reserva su espacio. El botón morado del hero es provisional y la experiencia de contacto se desarrollará más adelante.

## Criterios compartidos

1. **Marca y acción.** Tinta y morado en el sistema general. La cabecera y el hero comparten un fondo blanco con texto en grafito violáceo y una única acción sólida morada. Usar `Button` de variante `secondary` para la acción principal (actualmente provisional en el hero mientras se define la experiencia definitiva de contacto).
2. **Alcance local.** La portada puede tener su propia composición, tipografía fluida, medidas de botón y movimiento. Mantener los ajustes en el tramo del hero y su cabecera. Para las demás secciones aplicar el sistema general.
3. **Tokens.** Usar roles semánticos del sistema en los componentes. Centralizar colores y medidas reutilizables en `app/globals.css`. La paleta de Tailwind está desactivada. Usar `.dark` por tramo.
4. **Tipografía y maquetación.** Partir de Space Grotesk, los roles tipográficos y la rejilla del sistema. Reservar Space Mono para datos, medidas y código. Mantener un único `h1`. Admitir ajustes específicos por idioma, contenedor y orientación.
5. **Componentes.** Reutilizar `Button` y `Alert` de `components/ui`. Usar iconos de Lucide. Mantener estados de interacción y foco visibles. Evitar degradados en texto, glassmorphism, antetítulos decorativos y cifras de adorno.
6. **Accesibilidad.** WCAG 2.2 AA, controles táctiles de al menos 44 × 44 px y respeto de `prefers-reduced-motion`. Medir el contraste sobre el fondo efectivo, incluida la iluminación.
7. **Bilingüismo.** Texto visible en `lib/translations.ts`. Probar español e inglés con igual prioridad.
8. **Datos reales.** No publicar cifras, testimonios ni clientes sin verificar. Consultar [PRODUCT.md](PRODUCT.md).

## Si cambian los tokens

Mantener coherentes `app/globals.css`, `lib/utils.ts` (registro de utilidades para `tailwind-merge`), [DESIGN.md](DESIGN.md) y `.impeccable/design.json`. Revisar `/design-system` en claro y oscuro con `next dev`. Documentar las decisiones del hero cuando se tomen.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
