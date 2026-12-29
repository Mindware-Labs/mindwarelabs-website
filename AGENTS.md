# Mindware Labs · web

Web bilingüe de un estudio de ingeniería de software. Debe convencer a responsables de negocio y tecnología de que el equipo sabe construir, enseñándolo: ejemplos que se manejan y sistemas reales. Es una pieza de autor, no una plantilla.

- [PRODUCT.md](PRODUCT.md): público, voz y qué se puede afirmar. Leer antes de escribir textos.
- [DESIGN.md](DESIGN.md): sistema visual. Leer antes de cambiar o crear interfaz.

## Tecnología

Next.js 16 (App Router), React 19, TypeScript estricto, Tailwind CSS 4 con CSS Modules, Three.js sin envoltorio de React, GSAP con ScrollTrigger y SplitText, Lenis.

## Mapa

| Lugar | Contenido |
|---|---|
| `app/` | Rutas: portada, `proyectos/[slug]`, `privacy`, metadatos y la acción `actions.ts` del formulario |
| `components/home/` | Cabecera, hero y cerebro (`brain/`), preguntas (`faq/`), contacto (`contact/`), pie (`footer/`) y paso entre secciones (`passage/`) |
| `components/sections/` | Servicios y sus ejemplos (`demos/`), proceso y estudio |
| `components/home/projects/` | Muro de proyectos de la portada (`wall/`), artículo de cada uno (`article/`) y transiciones entre páginas |
| `components/failure/` | Página no encontrada y página de error; sus textos, en `lib/failure.ts` |
| `components/matter/` | Nube de partículas que releva al cerebro y recorre la página |
| `components/motion/Motion.tsx` | Todo el movimiento ligado al desplazamiento |
| `lib/` | Textos en ambos idiomas, idioma de la petición y datos del sitio |

## Comandos

```bash
npm run dev      # desarrollo en :3000
npm run lint
npm run build    # incluye el chequeo de tipos
npm start        # sirve la compilación
npm test         # necesita un servidor activo; HERO_URL cambia la dirección
```

El formulario usa las variables de `.env.example`. Sin ellas la web funciona y el envío avisa del fallo.

## Lo que no se ve en el código

- **Los clientes son anónimos.** Ni su nombre ni sus datos reales entran en el repositorio: tampoco en comentarios, nombres de archivo, commits o capturas. Lo acordó el estudio hasta tener su aprobación.
- **El idioma se decide en el servidor.** `?lang=es` o `?lang=en` mandan en esa petición; después, `Accept-Language`. El enlace de idioma de la cabecera y del pie usa ese parámetro, y `languageUrls` declara las dos direcciones a los buscadores. Los enlaces internos conservan el parámetro. Todo texto nuevo va en los dos idiomas.
- **El tema se decide antes de pintar.** Un script en `layout.tsx` lee la elección guardada o la del dispositivo y escribe `data-theme`. La lógica está en `lib/theme.ts` y los colores en `globals.css`. Todo cambio visual se revisa en claro y oscuro.
- **Solo se carga lo propio.** La política de `next.config.ts` bloquea cualquier servicio externo. Para añadir uno hay que permitirlo allí y contarlo en la página de privacidad.
- **El límite de envíos del formulario es por instancia.** Vive en la memoria del servidor (`lib/contact/limit.ts`). Contra un ataque repartido hace falta el cortafuegos del alojamiento.
- **La página tiene que funcionar sin adornos.** El contenido llega en el HTML; movimiento y WebGL se suman si el equipo puede. Hay personas con móviles modestos, movimiento reducido o WebGL bloqueado.
- **El rendimiento al desplazar es un requisito del dueño.** Una animación infinita fuera de pantalla bastó para duplicar el tiempo por fotograma en toda la página.

## Pruebas

`npm test` comprueba el HTML del servidor: idioma, enlaces, metadatos, formulario y recursos. No ve la página, así que un cambio visual se juzga en el navegador, en los dos idiomas, los dos temas y en móvil.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
