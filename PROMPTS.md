# Referencias de producción visual y componentes

## Hero y cabecera de portada

Seguir [HERO-DIRECTION.md](HERO-DIRECTION.md) para el alcance, la dirección artística, el contacto, la navegación y las pruebas. [PRODUCT.md](PRODUCT.md) recoge los datos reales. [DESIGN.md](DESIGN.md) describe el sistema compartido. Los ejemplos de otras secciones al final de este archivo son opcionales y se limitan a sus respectivos usos.

Usar herramientas locales sin coste y respetar las licencias de los recursos. Las referencias externas sirven para estudiar soluciones. Usar únicamente activos propios o autorizados.

### Investigación y exploración

Investigar referencias de fotografía de producto, diseño industrial y experiencias digitales. Identificar cómo resuelven el espacio, los materiales, la luz y el recorrido de lectura. Mantener una composición original de Mindware Labs.

Comparar al menos tres tratamientos de entorno con la misma pieza y texto. Evaluar cada uno en móvil y escritorio, tanto en reposo como en interacción cuando corresponda. Usar capturas temporales fuera de las rutas públicas. Seleccionar una dirección y conservar solo la implementación final en el sitio.

### Ejemplo de descripción de escena

> Fotografía de producto de una losa de cerámica blanca satinada con el símbolo original de Mindware Labs en relieve. Una luz lateral amplia define los lóbulos y deja leer las pistas y los nodos. El entorno morado noche comparte la dirección de luz y la perspectiva de la pieza. La sombra y el rebote describen el apoyo. Dejar una zona de lectura tranquila a la izquierda en escritorio. Reservar la tipografía y los controles para el HTML.

Adaptar esta descripción a cada exploración. Se admiten superficies minerales, grano fino, luz tonal, planos arquitectónicos y ecos geométricos discretos. Conservar el blanco mineral de la pieza y la forma exacta del símbolo. El lima se reserva para la acción y sus estados en la interfaz.

### Fuentes y parámetros iniciales

- En `../hero-3d-work/` están `scene.blend`, `build_scene.py`, `scene_info.json`, `symbol.svg`, `postprocess.py` y `render_final.sh`. Conservar los originales y trabajar en copias si se modifica la escena.
- El vector ya existe. Su referencia es `public/images/logos/logo_transparent_background.png`. Al comprobarlo, conservar el contorno, los huecos de los lóbulos y las pistas más finas. El objetivo de la comparación original fue una desviación máxima de 1 px a 1000 px de ancho.
- El render inicial usa una losa cuadrada de 30 cm de lado y 3 cm de grosor. El símbolo ocupa el 64 % del lado y su relieve mide el 6 % del ancho del símbolo. La cámara tiene 30° de giro, 11° de elevación y focal de 100 mm. El objeto ocupa el 72 % del ancho del lienzo.
- Estos datos permiten reproducir el punto de partida. Ajustar cámara, encuadre, biseles, material, apoyo e iluminación según el resultado visual.

### Ejecución local de Blender

En Windows, si `blender` no está en el PATH, usar `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe` desde PowerShell con el operador `&`. Ejecutar `build_scene.py` desde una copia junto a `symbol.svg`. El script escribe `scene_info.json` y, sin cámara seleccionada, guarda `scene.blend` junto al script.

La cámara lateral de partida se selecciona con `--variant a`. Para trabajar solo con ella, invocar el script directamente y usar `postprocess.py <etiqueta> a` con el render y la máscara correspondientes. El auxiliar `render_final.sh` requiere Git Bash y procesa ambas cámaras históricas. Estas cámaras son recursos de producción, independientes del único hero de la aplicación.

Para posproducir la cámara lateral, colocar `<etiqueta>_a_raw.png` y `<etiqueta>_a_mask.png` en la subcarpeta `final/` del directorio donde esté la copia de `postprocess.py`. Los resultados quedan en `review/<etiqueta>/`. El control de halos original usa tinta y gris claro. Revisar también sobre el morado noche `#292044` y el entorno final de la portada.

### Luz y material

Probar luz rasante para definir el relieve, relleno controlado para conservar detalle y recorte suave para separar la silueta. Ajustar la rugosidad y la microtextura para evitar reflejos de plástico. Revisar la lectura a escala móvil, en especial las pistas, los cantos y los nodos inferiores.

| Referencia técnica opcional | En Blender (Cycles) | Si se justifica una escena en tiempo real |
|---|---|---|
| `one large overhead softbox` | Luz de área grande (≈ 2 × el objeto) sobre él, 4–6 veces la potencia del relleno | `RectAreaLight` grande o entorno HDRI de estudio suave |
| `gentle fill from the left` | Segunda luz de área, ancha y débil, a la izquierda | Luz direccional débil, sin sombra |
| `satin white ceramic` | No metálico, rugosidad 0,3–0,4, capa de barniz débil | `clearcoat` 0,3, `roughness` 0,35 |
| `machined chamfers` | Modificador de bisel, 2–3 segmentos | Geometría con bisel (`RoundedBoxGeometry` o modelo exportado) |

### Render e integración

Si se necesita otro render, usar Blender y conservar los maestros fuera de `public/`. En la producción inicial se renderizó a 3200 × 3200 px y se redujo a 1600 × 1600 en luz lineal con alfa premultiplicado. Ajustar la resolución y el encuadre a la composición elegida.

- Comparar un entorno integrado en el render con una composición por capas cuando ayude a decidir la técnica. La imagen debe mantener proporciones, bordes limpios y una sombra coherente. Evitar rotaciones simuladas mediante deformación plana.
- Comprobar que la imagen y el entorno encajan sin halo, costuras ni bandas. Revisar los reflejos y las sombras a tamaño real. Validar el contraste detrás de textos, enlaces y foco.
- Los archivos actuales son `public/media/hero/relief.avif` y `relief.webp`. Optimizar las exportaciones, declarar sus dimensiones y medir la carga. Incorporar gráficos en tiempo real solo si su valor visual justifica el coste y hay alternativa estática.
- Mantener el texto visible en `lib/translations.ts`, incluidos los controles y mensajes de contacto. Usar `Button` con `secondary` para la única acción sólida. Coordinar el movimiento y respetar la preferencia de movimiento reducido en todos los elementos.

## Referencias para otras secciones del sitio

Los ejemplos siguientes corresponden a servicios, texturas generales y componentes compartidos. Los colores y encuadres son ejemplos para esos usos. Consultar [HERO-DIRECTION.md](HERO-DIRECTION.md) para la portada.

### Objetos de servicios

| Sujeto | Texto | Qué cuenta |
|---|---|---|
| Despiece por capas | `five identical square plates stacked vertically with narrow even air gaps, aligned on one axis, thin cylindrical pins at the corners` | Capas de un sistema |
| Retícula de nodos | `a precise three-dimensional lattice of small spherical nodes joined by thin rods, arranged on a regular grid` | Integraciones; eco de los nodos del logo |
| Monolito mecanizado | `a single rectangular monolith with one deep machined channel running through it` | Plataforma, base sólida |
| Módulos en fila | `a row of identical rounded modules on a shared rail, one slightly lifted` | Proceso por pasos |
| Esfera seccionada | `a sphere cut into concentric shells, one shell rotated open to reveal the core` | Datos e IA, profundidad |

Una posible serie para los seis servicios usa objetos de una misma familia. La coherencia la da la escena: un solo archivo con la misma luz, la misma cámara y los mismos materiales, donde solo cambia el objeto.

```
Studio product photograph of {OBJECT}, part of a consistent series of abstract engineered objects, made of bead-blasted graphite aluminum and satin white ceramic, with {ACCENT_PART} in deep amethyst violet as the single accent. Centered, occupying the middle half of a square frame, seamless pale cool-gray paper backdrop, one large overhead softbox, soft contact shadow. Three-quarter view from slightly above, 100mm lens, f/11.
Avoid: text, watermarks, people, neon, particles, lens flare, toy-like plastic.
Frame: 1:1 → 1200 × 1200.
```

- En una cuadrícula de seis, el acento por imagen es pequeño pero se suma. Si en la vista ya hay un botón `secondary`, valorar dejar los objetos solo en tinta y blanco.

### Texturas para secciones de contenido

Para superficies de lectura, mantener una textura discreta que permita leer el contenido con comodidad.

```
Flat top-down view of a seamless sheet of {MATERIAL}, evenly lit by a very large diffused light, extremely subtle fine grain, no objects, no edges, no shadows, uniform tone close to {TONE}, tileable.
Avoid: text, watermarks, people, neon, particles, lens flare, toy-like plastic, pattern, stains, folds.
Frame: 3:2 → 1800 × 1200, tileable.
```

- `{MATERIAL}`: `uncoated cotton paper`, `bead-blasted aluminum`, `frosted glass`. `{TONE}`: `pale cool gray` en claro, `deep charcoal` en oscuro.
- En Blender se hace con ruido procedimental en coordenadas repetibles y cámara ortográfica; se comprueba que las costuras no se ven al repetir.

### Pares para transiciones entre secciones

Dos estados del mismo objeto para un cambio suave entre secciones (fundido o barrido, siempre con `prefers-reduced-motion`). Salen de la misma escena: solo se mueven las piezas.

```
State A: ...{OBJECT} fully assembled, plates closed with no gaps...
State B: ...the same {OBJECT} in an exploded view, plates separated by even air gaps along the same axis...
```

- Si la transición vive en la página, la escena de R3F puede interpolar entre los dos estados en vez de cruzar dos imágenes.

## Componentes compartidos

### Familia de botones

```
Revisa components/ui/button.tsx contra DESIGN.md › Components › Buttons, sin cambiar la API pública.
Objetivo: una familia compacta y simétrica.
- Tamaños base de la familia compartida fuera del hero: xs 28, sm 36, default 44 y lg 52 px; relleno horizontal ≈ 0,4 × alto; 4px menos del lado del icono (data-icon).
- Todas las variantes con borde de 1px (transparente si no se ve), para medir igual a igual tamaño.
- Usar los roles de DESIGN.md. El botón de contacto usa secondary, lima en el hero y morado en las demás vistas. Es la única acción sólida de su vista.
- Estados: foco de 2px en ring con 2px de separación; pulsado scale(0.97) en 150ms con ease-out, solo sin prefers-reduced-motion; deshabilitado con tonos propios, sin opacidad; loading que conserva el ancho.
- Solo roles semánticos, nada de hex ni tamaños genéricos de Tailwind.
Comprueba en /design-system, en claro y en oscuro, en EN y ES, a 375px y en escritorio. Mide el contraste de cada par nuevo.
```

### Avisos

```
Revisa components/ui/alert.tsx contra DESIGN.md › Components › Alerts.
Objetivo: avisos con borde sutil y jerarquía clara, sin bloques de color pesados.
- Rejilla icono 20px + texto, 12px de separación, relleno 16px, rounded-xl, borde de 1px del estado.
- Color pleno solo en el icono; título text-label 600 en foreground; cuerpo text-body-sm en foreground/80.
- info neutra: fondo info-soft y borde info-border, morado solo en el icono.
- Una forma de icono distinta por estado (CircleCheck, TriangleAlert, OctagonAlert, Info). Nunca una barra lateral de color.
- role="alert" solo para errores tras una acción; role="status" para confirmaciones; sin rol en avisos estáticos.
Comprueba los cuatro estados en claro y en oscuro, y el contraste del cuerpo sobre cada fondo de estado.
```

## Herramientas de referencia

Consultar las skills disponibles para investigación, crítica, tipografía, accesibilidad, movimiento, producción 3D y pruebas. La tabla registra la revisión del 18 de diciembre de 2026. Comprobar la disponibilidad actual antes de usarlas. Elegir según la tarea. Las herramientas instaladas para otras exploraciones no obligan a añadir dependencias al sitio.

| Skill | Estado | Commit | Notas de la revisión |
|---|---|---|---|
| `blender-production` | Instalada | Randroids-Dojo/skills `be343d8` | MIT. Usa Python dentro de Blender y MCP solo si existe: funciona sin interfaz y sin add-ons. Scripts: diagnóstico de escena, resumen de tiempos, un puente de archivos opcional que solo ejecuta scripts de una carpeta permitida, y `sequence_tools.py`, que llama a ffmpeg en local para vídeo. Nada de red ni claves |
| `threejs-react-three-fiber` | Instalada | CloudAI-X/threejs-skills `0e18186` | MIT. Un solo SKILL.md, sin scripts. Escrita para three r186, fiber 9.8 y drei 10.7; las versiones de cada proyecto se comprueban antes de usarla |
| `r3f-best-practices` | Instalada | emalorenzo/three-agent-skills `f950f95` | MIT. Solo markdown (SKILL.md y reglas), sin scripts |
| `blender-3d` | Descartada | — | Exige el add-on blender-mcp y un servidor por `uvx`; `blender-production` cubre lo mismo sin instalar nada más. Su repositorio de origen no es público con el nombre de la ficha |
| blender-skills (kevinbadi) | Descartada | — | Orientada a vídeo (giros de cámara en ProRes) y a modelos importados; destinada a otros flujos de producción |
