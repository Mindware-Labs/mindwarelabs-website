# Rediseño del hero y la cabecera de Mindware Labs

## Alcance y prioridades

Esta guía recoge el encargo de rediseño de la portada (`/`). El prompt maestro del usuario define el alcance de la implementación. Para el hero y su cabecera, esta guía concreta las excepciones al sistema general de [DESIGN.md](DESIGN.md). [PRODUCT.md](PRODUCT.md) recoge los datos verificables. [PROMPTS.md](PROMPTS.md) aporta referencias técnicas.

Partir del único hero que está en la portada. Conservar una sola implementación final. Las exploraciones son temporales y se mantienen fuera de las rutas públicas. Preservar el trabajo ajeno, las fuentes 3D originales y las secciones ajenas al encargo.

## Identidad que se conserva

- Estudio de ingeniería de software de principio a fin, con la misma prioridad para español e inglés.
- Logo oficial blanco y símbolo cerebral original, con sus pistas, huecos y nodos intactos, en relieve sobre una losa de cerámica blanca.
- En escritorio, contenido a la izquierda y pieza a la derecha. Una única acción sólida de contacto.
- Morado noche `#292044` como base del entorno, blanco mineral `#EFF0E8`, lavanda `#B8B4C6`, lima `#D9EF45` para la acción, lima claro `#E5F57A` para su interacción y morado elevado `#352B55` para superficies. Admitir tonos derivados para iluminación, profundidad y jerarquía.
- Space Grotesk como familia de partida. Space Mono queda para datos, medidas y código.

## Dirección artística

La prioridad es que fondo, luz y relieve formen un espacio creíble. Buscar la precisión de una fotografía de producto industrial. La escena debe funcionar en reposo y permitir entender enseguida qué hace el estudio y cómo contactarlo.

Investigar referencias reales de diseño industrial, fotografía de producto y sitios tecnológicos. Extraer principios y construir una composición original. Comparar al menos tres tratamientos de fondo sustancialmente distintos con el mismo contenido. Entre las posibilidades están el estudio fotográfico con suelo continuo, la textura mineral, los planos arquitectónicos, la iluminación abstracta y el relieve ambiental derivado de las pistas del símbolo.

Dar preferencia a la coherencia entre luz, perspectiva, sombra de contacto y material. Se pueden usar gradaciones de luz, textura, grano fino, rebotes y sombras físicas. Evitar manchas circulares, costuras, bandas, ruido evidente, neón, auroras, retículas genéricas y repeticiones del logo. Reservar un espacio de lectura estable. Medir los contrastes en la zona real más desfavorable de cada fondo y estado.

Elegir entre CSS, SVG, texturas, renders y gráficos en tiempo real según el resultado y su coste. Añadir WebGL solo si hay una ventaja demostrable. Para una rotación tridimensional usar geometría real. Mantener una alternativa estática de calidad.

## Composición y tipografía

El contenedor, la rejilla, la altura, la alineación vertical, la escala y el orden en móvil se pueden ajustar específicamente para este tramo. Medir desde el contorno visible de la losa, descontando los márgenes transparentes. Buscar asimetría controlada y equilibrio entre mensaje, acción y pieza. Revisar la escala en monitores grandes y las alturas reducidas.

Los siguientes rangos sirven para experimentar. Elegir valores finales mediante capturas y pruebas en ambos idiomas.

| Elemento | Exploración |
|---|---|
| Separación visual a 1440 px | Comparar 130–170 px con los 216 px iniciales |
| Titular | Evaluar máximos de 64–76 px, peso 500–550, interlineado 1,03–1,08 y espaciado de −0,03 a −0,045 em |
| Descripción | Evaluar 18–20 px, ritmo de lectura y contraste respecto al segundo tramo del titular |
| Logo | Probar un aumento visible del 15–25 % y corregir la alineación óptica |
| Botón | Probar 54–56 px de altura, relleno, radio, distancia a la flecha e interacción |
| Pieza en móvil | Comparar un tamaño un 20–30 % menor y los dos órdenes de lectura |

Ajustar la tipografía al espacio disponible. Permitir cortes de frase distintos en ES y EN. Evitar que «a fin.» quede aislado por una diferencia mínima de ancho. Revisar especialmente 1024, 1440, 1920 y 2560 px. Preservar un solo `h1` y texto HTML legible, sin degradados de texto.

En tableta y móvil horizontal, considerar alto y orientación además del ancho. Corregir el salto de composición entre 1023 y 1024 px. Evitar que la pieza desplace el mensaje varias pantallas. Permitir desplazamiento natural cuando haga falta.

## Pieza y producción

La escena, los scripts, el vector y los archivos maestros están en `../hero-3d-work/`. Los recursos web de partida son `public/media/hero/relief.avif` y `relief.webp`. [PROMPTS.md](PROMPTS.md) documenta cómo se produjo el original.

Revisar grosor, biseles, radios, altura del relieve, rugosidad, reflejos, iluminación, encuadre, apoyo y sombra. Se puede volver a renderizar con Blender conservando la geometría identificativa del símbolo. Validar la lectura de las pistas a tamaño móvil y la integración con el fondo elegido. Incluir en `public/` solo recursos finales optimizados con dimensiones explícitas.

## Cabecera, idioma y contacto

- Sustituir los enlaces de relleno por destinos reales. Omitir las secciones que aún no existan. Evitar duplicar el botón lima.
- Implementar un selector ES/EN accesible con preferencia persistente, detección inicial y sincronización de `<html lang>`. Conservar `?lang=es` y `?lang=en` para las pruebas según [PRODUCT.md](PRODUCT.md). La incorporación del selector por sí sola no implica retirar `proxy.ts`.
- Cerrar el menú al elegir una opción, pulsar Escape, pulsar fuera o abandonar el menú con el foco. Gestionar el retorno del foco y los atributos ARIA.
- Revisar titular, descripción y acción en ambos idiomas. El mensaje debe ser natural y comprensible para quien decide una compra. Se puede mencionar que la primera llamada la atiende un fundador.
- El destino disponible es el correo de [PRODUCT.md](PRODUCT.md). Evaluar «Hablemos de tu proyecto» y «Let's discuss your project» y comunicar que el contacto abre el correo. Evitar prometer una reserva inmediata o inventar integraciones.

## Movimiento

Se pueden coordinar entradas, ajustar tiempos por elemento y explorar una respuesta ambiental o al puntero si mejora la composición. Mantener el contenido disponible de inmediato. Evitar desplazamientos exagerados, precargas artificiales y movimiento continuo sin propósito. Pausar el trabajo gráfico fuera de vista. Respetar `prefers-reduced-motion` en todas las capas, incluida la flecha del botón y el menú.

## Verificación del rediseño

Registrar el antes y el después. Evaluar la composición en reposo y en interacción, corregir lo observado y repetir la revisión. Probar `/?lang=es` y `/?lang=en` y los anchos próximos a cada cambio de composición.

| Contexto | Ventanas en píxeles CSS |
|---|---|
| Móvil | 320×568, 360×740, 375×667, 375×812, 390×844, 412×915, 430×932 |
| Horizontal | 568×320, 667×375, 844×390, 932×430 |
| Tableta | 768×1024, 820×1180, 912×1368, 1023×768, 1024×768, 1024×1366 |
| Escritorio | 1100×700, 1280×720, 1366×768, 1440×900, 1536×864, 1600×900, 1920×1080 |
| Pantallas grandes | 2560×1440, 3440×1440 |

- Probar zoom al 125 %, 150 % y 200 %, reflujo a 320 px CSS, teclado, controles táctiles de al menos 44 × 44 px, lector de pantalla, foco, movimiento reducido y navegación. Comprobar contraste de 4,5∶1 en texto normal y 3∶1 en texto grande, bordes de campo y foco.
- Comprobar fuentes, imágenes, consola, desbordamientos, redimensionado y navegadores disponibles. Registrar qué se ha probado.
- Evaluar LCP ≤ 2,5 s, CLS ≤ 0,1, Lighthouse Performance ≥ 90 y Accessibility ≥ 95 como objetivos. Distinguir laboratorio de datos reales. Evaluar INP ≤ 200 ms con datos de campo cuando existan.
- Al implementar, ejecutar `npm run lint`, `npx tsc --noEmit` y `npm run build` desde `mindwarelabs-website/`. Documentar decisiones finales, pruebas, limitaciones y archivos afectados. Retirar los experimentos del sitio. No publicar ni hacer commits, pushes o cambios de rama sin autorización.
