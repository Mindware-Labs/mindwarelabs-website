# Mindware Labs · sitio web

Sitio de [Mindware Labs](https://mindwarelabs.net), estudio de software a medida. Bilingüe (inglés y español, con la misma prioridad).

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

Next.js 16 (App Router), React 19, Tailwind CSS v4 y componentes shadcn en `components/ui`. Esta versión de Next.js trae cambios incompatibles con versiones anteriores: consulta `node_modules/next/dist/docs/` antes de escribir código (ver [AGENTS.md](AGENTS.md)).

## Documentos de referencia

| Archivo | Qué contiene |
|---|---|
| [DESIGN.md](DESIGN.md) | Sistema de diseño: color, tipografía, espaciado, rejilla, forma, componentes y reglas. Es la fuente de verdad visual. |
| [PRODUCT.md](PRODUCT.md) | Público, propósito, posicionamiento, voz y qué datos están verificados. |
| [AGENTS.md](AGENTS.md) | Reglas obligatorias para quien trabaje en el código, personas o agentes. `CLAUDE.md` lo importa junto con los dos anteriores. |

Los tokens de diseño están en `app/globals.css`. Con `npm run dev`, la ruta `/design-system` muestra el sistema completo en claro y en oscuro; en producción responde 404.

## Estructura

- `app/`: rutas, layout, SEO (`sitemap.ts`, `robots.ts`, `manifest.ts`, `opengraph-image.tsx`) y tokens (`globals.css`).
- `components/ui/`: componentes base (shadcn) alineados con DESIGN.md.
- `components/`: proveedores de idioma (`LangProvider`) y movimiento (`MotionProvider`); `ChatbotWidget`, pendiente de rediseño.
- `lib/translations.ts`: todo el copy en inglés y español. `lib/detect-lang.ts`: elige el idioma por cookie y `Accept-Language`.
- `.claude/skills/`: skills de diseño de terceros instaladas para este proyecto (registradas en `skills-lock.json`).
