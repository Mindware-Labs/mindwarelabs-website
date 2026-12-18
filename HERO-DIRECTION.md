# Hero de la portada

El 18 de diciembre de 2026 se eligió el encuadre lateral A con fondo morado noche liso y botón lima. Es el único hero de la página principal (`/`). La paleta se limita a la cabecera y al hero según [DESIGN.md](DESIGN.md).

## Composición

- `app/page.tsx` reúne la cabecera y el contenido principal en el tramo `.dark.home-hero`. Los roles de color se definen en `app/globals.css`.
- `components/home/SiteHeader.tsx` contiene el logo blanco, las tres opciones provisionales y el menú móvil. El logo y el texto del hero comparten el margen de `page-container`.
- `components/home/Hero.tsx` usa `page-grid` desde 1024 px. El texto ocupa las columnas 1–5, la columna 6 queda libre y la pieza ocupa las columnas 7–12. Los centros verticales del texto y de la losa quedan alineados.
- En una columna, la pieza va sobre el texto. El botón ocupa todo el ancho por debajo de 640 px.
- El fondo es plano. La sombra de contacto forma parte de la imagen. El texto y la imagen aparecen una vez con una transición de opacidad de 500 ms. Con movimiento reducido se ven desde el primer instante.

## Contenido

El titular usa `text-display` en dos bloques, con `foreground` y `muted-foreground`. La línea de apoyo usa `text-lead` y `max-w-text`. La única acción sólida es un `Button` de variante `secondary` y tamaño `lg` que abre el correo de contacto. Los textos en español e inglés viven en `lib/translations.ts`.

## Pieza 3D

Una sola pieza de cerámica blanca satinada: una losa cuadrada en pie con el símbolo en relieve en su cara frontal. Losa y relieve son el mismo material y el mismo objeto; el símbolo se lee por la luz y la sombra, no por el color.

| Aspecto | Especificación (L = lado de la losa) |
|---|---|
| Losa | Cuadrada, en pie sobre su canto inferior. Grosor ≈ 10 % de L. Esquinas redondeadas (radio ≈ 4 % de L) y bisel fino en todas las aristas (≈ 1 % de L) |
| Símbolo | Centrado en la cara frontal, ancho ≈ 64 % de L (margen ≈ 18 % a cada lado). Contorno exacto del logo: sin redibujar, estirar ni recortar |
| Relieve | Altura ≈ 6 % del ancho del símbolo (≈ 3,8 % de L), unas dos veces la pista más fina. Bisel fino en el canto del relieve para que la luz lo dibuje |
| Material | Cerámica blanca satinada: no metálica, rugosidad 0,3–0,4, barniz débil, grano muy fino. Un solo material, sin color, sin brillo duro |
| Apoyo | La losa descansa en una superficie invisible; solo queda su sombra de contacto, corta y suave |
| Luz | Principal rasante desde la izquierda (casi paralela a la cara frontal), grande y suave: es la que hace legible el relieve. Relleno muy débil a la derecha. Recorte fino detrás para separar los cantos del fondo oscuro. Todas blancas |

Sin la luz rasante, un relieve blanco sobre blanco desaparece: la luz es parte de la pieza.

La cámara lateral tiene 30° de giro, 11° de elevación y una focal de 100 mm. La losa ocupa el 72 % del ancho del lienzo y está centrada en ambos ejes. Los archivos transparentes `public/media/hero/relief.avif` y `relief.webp` miden 1600 × 1600 px. Se usa la misma pieza para todos los anchos. Véase [PROMPTS.md](PROMPTS.md) para la producción en Blender.

## Revisión

Probar `/?lang=es` y `/?lang=en` en móvil, tableta y escritorio. Verificar que el texto y la losa se leen completos, que no hay desplazamiento horizontal y que funcionan el menú móvil, el foco y la preferencia de movimiento reducido.
