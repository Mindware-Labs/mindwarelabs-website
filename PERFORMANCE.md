# Rendimiento: Astro frente a Next.js

Medido el 28 de diciembre de 2026 en local, con las dos versiones compiladas para producción, por turnos y con un Chrome nuevo en cada repetición. Portada en español y caché vacía. Medianas de cinco cargas. El teléfono es simulado: 390 × 844, procesador cuatro veces más lento y red de 1,6 Mbps.

| | Next.js, escritorio | Astro, escritorio | Next.js, teléfono | Astro, teléfono |
|---|---:|---:|---:|---:|
| Primera pintura (FCP) | 368 ms | 356 ms | 1496 ms | 1156 ms |
| Contenido principal (LCP) | 1904 ms | 2032 ms | 3208 ms | 2124 ms |
| Bloqueo de la página | 0 ms | 0 ms | 86 ms | 0 ms |
| Ejecución de JavaScript | 181 ms | 56 ms | 229 ms | 56 ms |
| JavaScript transferido | 183 KB | 26 KB | 173 KB | 16 KB |
| Total transferido | 516 KB | 313 KB | 626 KB | 416 KB |
| Peticiones | 23 | 15 | 21 | 11 |
| Saltos de maquetación (CLS) | 0 | 0 | 0 | 0 |

En escritorio el LCP es un empate: los márgenes se solapan (1888–2180 y 1808–2044 ms) y lo fija la animación de entrada del titular, que es la misma.

## Qué cambió en esta revisión

Frente a la versión anterior de Astro. Cinco cargas en escritorio y cuatro en teléfono.

| | Antes | Ahora |
|---|---:|---:|
| FCP en escritorio | 444 ms | 316 ms |
| LCP en teléfono | 2236 ms | 2098 ms |
| Fuentes | 70 KB | 52 KB |
| Total en teléfono | 442 KB | 416 KB |

- **Primero la portada.** Lo que queda debajo se monta después de la primera pintura, por partes: `src/scripts/after-paint.ts`.
- **Fuentes.** Solo llevan los pesos que se usan. El contorno se desvía como mucho 1,3 unidades de 2000.
- **Logo.** Un ancho de 416 px para teléfonos de densidad 3.
- **HTML.** Clases de cinco letras y guiones sin comentarios: de 179 a 163 KB sin comprimir.

Se descartó recomprimir la máscara del cerebro, porque pesaba más, y recodificar su modelo, que ahorraba como mucho 29 KB a cambio de más código.

## Sin medir

La fluidez al desplazarse, los artículos y Lighthouse no se repitieron tras estos cambios. Los tiempos locales no incluyen la distancia al servidor.
