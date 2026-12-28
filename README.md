# Mindware Labs · Astro

Sitio de Mindware Labs, migrado de Next.js a Astro. Es una portada (`/`) y cinco artículos (`/proyectos/[slug]`), en español e inglés, con las escenas WebGL 2, las animaciones y los textos de la versión original. El proyecto es independiente: no lee nada de la carpeta de Next.js.

- [DESIGN.md](DESIGN.md): sistema visual, comportamiento esperado y organización del código.
- [MIGRATION.md](MIGRATION.md): qué cambió respecto a Next.js y por qué.
- [PERFORMANCE.md](PERFORMANCE.md): mediciones de las dos versiones.

## Requisitos

Node.js 22.23.4 o posterior y npm. Para que el formulario envíe correos, copiar `.env.example` como `.env` y completarlo. Lo demás funciona sin claves.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias. `npm ci`, exactamente las del archivo de bloqueo |
| `npm run dev` | Desarrollo en [localhost:3000](http://localhost:3000) |
| `npm run build` | Compila en `dist/` y deja los textos ya comprimidos en Brotli y gzip |
| `npm run preview` | Sirve `dist/` en el puerto 3000, igual que en producción. `PORT` y `HOST` son opcionales |
| `npm run check` | Tipos de TypeScript y de los componentes de Astro |
| `npm run lint` | ESLint |
| `npm test` | Pruebas sin navegador sobre `dist/`. Levanta su propio servidor en un puerto libre. Con `HERO_URL` prueba uno que ya esté en marcha |
| `npm run test:browser` | Usa la página como una persona, en el Chrome instalado. Necesita un servidor en el 3000. Con `-- --browser firefox,webkit` usa los de Playwright |

La versión de Next.js usa el mismo puerto. Para abrir las dos a la vez, servir esta en otro: `npm run dev -- --port 4321`, o la variable `PORT` con `npm run preview`.

## Cómo funciona

Astro compila una página por idioma y variante: `dist/es/`, `dist/en/`, `dist/es/proyectos/fdi/`… Las direcciones públicas son las de siempre, sin idioma en la ruta. `server/negotiate.ts` decide qué página corresponde a cada petición:

1. `?lang=es` o `?lang=en` manda.
2. Sin él, la preferencia del navegador (`Accept-Language`).
3. Sin preferencia compatible, inglés.

`?project=` elige el proyecto que espera delante en el muro. En desarrollo se aplican las mismas reglas.

## Publicar

`npm run build` y `npm run preview` bastan en cualquier equipo con Node.js: el servidor no tiene dependencias. Colocar HTTPS delante con un proxy.

**Vercel.** Está listo para importar el repositorio con la rama `astro`: `vercel.json` indica cómo compilar y `middleware.ts` elige la página de cada visita con las reglas de `server/negotiate.ts`. Las variables de `.env.example` se escriben en Settings > Environment Variables y necesitan un nuevo despliegue. `api/contact.ts` recibe el formulario. En su compilación, `server/outside.ts` prepara la copia que adelanta las fuentes.

Otro alojamiento solo de archivos no elige el idioma. Para usar uno, o un CDN, hay que repetir allí las reglas de `server/negotiate.ts` y estas cabeceras:

- Páginas: `Cache-Control: private, no-cache` y `Vary: Accept-Language, Accept-Encoding, Sec-Fetch-Site, Sec-Purpose`. No usar `no-store`, que impide que Atrás recupere la página tal como quedó.
- `/_astro/*`: `Cache-Control: public, max-age=31536000, immutable`.
- `Link` con las dos fuentes de entrada, solo para quien llega de fuera. Ver «Reglas de rendimiento» en DESIGN.md.

El formulario necesita las claves de Resend y un dominio verificado allí. Ver «Envío de la solicitud», en DESIGN.md. En una vista previa, `SOCIAL_URL` cambia la dirección de las imágenes para redes al compilar.

## Medir y comparar

Con las dos versiones compiladas y servidas:

| Comando | Qué hace |
|---|---|
| `node scripts/perf/duel.mjs load,descent audit/perf/x.json --a URL --b URL` | Mide dos versiones por turnos, con un Chrome nuevo cada vez |
| `node scripts/perf/visual/capture.mjs URL carpeta --device phone` | Guarda cada sección en instantes repetibles |
| `node scripts/perf/visual/compare.mjs carpetaA carpetaB` | Compara las capturas píxel a píxel |
| `node scripts/perf/visual/parity.mjs URL-A URL-B` | Compara etiquetas, textos, medidas y estilos calculados |

Las capturas y los resultados se guardan en `audit/`, que no forma parte del sitio ni del repositorio.
