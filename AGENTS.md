<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Sistema de diseño (obligatorio en todo trabajo de UI)

Antes de crear o tocar cualquier interfaz, lee:

- [DESIGN.md](DESIGN.md): la fuente de verdad visual (color, tipografía, espaciado, rejilla, forma, elevación, componentes y reglas). Si algo de aquí choca con DESIGN.md, manda DESIGN.md.
- [PRODUCT.md](PRODUCT.md): público, propósito, voz y qué datos están verificados.
- [HERO-DIRECTION.md](HERO-DIRECTION.md): solo si tocas el hero de la home. Recoge la composición lateral, la losa blanca, la paleta local y los criterios de revisión.
- [PROMPTS.md](PROMPTS.md): solo si produces imagen (heroes, secciones, texturas) o rehaces botones y avisos. Incluye la producción de la losa en la sección 8.

Los tokens viven en `app/globals.css`. El muestrario vivo está en `/design-system` (solo con `next dev`; en producción responde 404). `.impeccable/design.json` es el archivo complementario de DESIGN.md para la skill `impeccable` y se regenera con él.

## Reglas que no se rompen

1. **Tinta como principal, morado como secundario.** Texto, titulares, botón principal (`default`), iconos, bordes y tramos oscuros son tinta (`ink`). El morado de marca es el color secundario: rellenos con `secondary` (botón de conversión y secundario sólido) y `secondary-soft` (botón `soft`, chips, seleccionados); líneas y texto con `accent` (enlaces, foco, marcadores). La acción de conversión (agendar la llamada) va en `secondary` y es la única acción sólida de su vista (decisión del 2026-12-17). En las vistas sin ella, como mucho un primario y un secundario sólido por grupo de acciones. Solo la cabecera y el hero de portada usan el fondo morado noche liso con acción lima (`.dark.home-hero`). Los titulares y párrafos nunca van en morado.
2. **Solo roles semánticos.** Usa `bg-background`, `bg-muted`, `bg-card`, `bg-primary`, `text-foreground`, `text-muted-foreground`, `text-subtle-foreground`, `border-border`, `border-input`, `ring`, `text-accent`, `bg-success-soft`, etc. Nada de hex, `rgb()` ni `bg-[#…]` en componentes. La paleta por defecto de Tailwind está desactivada: `gray-*`, `purple-*`, `black` y similares no existen.
3. **Tramos oscuros con `className="dark"`** en la sección; los roles se remapean solos. No hay modo oscuro global.
4. **Tipografía por roles.** `text-display` (uno por página, en el `h1`), `text-headline` (`h2`), `text-title` (`h3`), `text-lead`, `text-body`, `text-body-sm`, `text-label`, `text-caption` y `text-data`. Cada uno fija tamaño, interlineado, tracking y peso. Space Grotesk para todo (`font-display` y `font-sans` son la misma familia): titulares, texto, botones y navegación. Space Mono (`text-data`, `font-mono`) solo para datos, medidas y código, con cifras tabulares. No uses `text-sm`, `text-xl` y similares en código nuevo, ni otras familias o pesos (decisión del 2026-12-17).
5. **Maquetación con los tokens.** `page-container` (o `page-container-wide`), `page-grid` (4/8/12 columnas), `py-section`, `mb-section-head`, `px-gutter`, `gap-grid` y `max-w-text` para texto corrido. Espaciado sobre la base de 4px de Tailwind.
6. **Forma y elevación.** Botones y campos `rounded-lg` (8px); tarjetas `rounded-xl` (12px), con borde y sin sombra. `shadow-overlay` solo en lo que flota. Nunca barras de color en un solo lado de una caja.
7. **Prohibido.** Degradados y texto con degradado, glassmorphism, antetítulos o etiquetas encima de los titulares, números de sección decorativos, emoji como iconos (usa `lucide-react`) y Space Mono como adorno (en etiquetas, antetítulos o titulares, o con cifras inventadas).
8. **Accesibilidad.** WCAG 2.2 AA: 4.5:1 en texto y 3:1 en bordes de campo y foco. Comprueba cualquier par de colores nuevo antes de usarlo. Objetivos táctiles de 44px como mínimo. Toda animación respeta `prefers-reduced-motion`.
9. **Bilingüe.** El copy sale de `lib/translations.ts` (en/es, con la misma prioridad). Prueba cada pantalla en los dos idiomas, a 375px y en escritorio.
10. **Botones y avisos con sus componentes.** Acciones con `Button` (`components/ui/button.tsx`): variantes `default` (tinta: la acción principal de las vistas sin acción de conversión, una por vista), `secondary` (lima en el hero y morado sólido en el resto del sitio: la acción de conversión, sola como acción sólida de su vista; en las vistas sin ella, la segunda acción), `soft` (morado suave), `outline`, `ghost`, `destructive` y `link`; tamaños `sm` 36px, `default` 44px y `lg` 52px; `loading` para envíos. Avisos con `Alert` (`components/ui/alert.tsx`): `success`, `warning`, `error` e `info` (neutra, con el morado solo en el icono). No recrees sus estilos a mano, no atenúes con opacidad un control deshabilitado y no quites el contorno de foco. Especificación completa en DESIGN.md › Components.
11. **Datos reales.** No publiques cifras, testimonios ni clientes sin verificar (PRODUCT.md › Evidence on Hand).

## Si cambias un token

Cambia a la vez `app/globals.css`, `lib/utils.ts` (la lista de tokens propios que necesita tailwind-merge para no borrar clases como `text-label`), DESIGN.md (frontmatter y texto) y `.impeccable/design.json`. Revisa después `/design-system` en claro y en oscuro.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
