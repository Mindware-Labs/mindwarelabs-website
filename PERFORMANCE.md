# Mindware Labs · Rendimiento

Auditoría y optimización de la portada y de los cinco artículos, diciembre de 2026. Las cifras de «antes» corresponden al commit `24617ee`. Las de «después», a la misma página con los cambios de este documento. Las dos versiones se compilaron para producción y se midieron en el mismo equipo, una tras otra.

## A. Resumen

La página ya era fluida una vez vista. Lo que se notaba lento era la primera vez: la primera visita, la llegada a cada sección y la primera pulsación. Tres causas explicaban casi todo:

1. **La página esperaba a la gráfica.** Creaba contextos de WebGL y pedía datos mientras Chrome aún preparaba los degradados. Cada espera detenía el hilo principal, hasta 686 ms seguidos.
2. **Descargaba lo que no se veía o no hacía falta.** Three.js para dibujar tres objetos, un póster de reserva que nunca aparecía y cuatro capturas de proyectos.
3. **Recomponía la ventana 60 veces por segundo** para mover la luz centésimas de píxel.

| Lo principal | Antes | Después |
|---|---:|---:|
| Primera visita: primer contenido | 1000 ms | 552 ms |
| Primera visita: bloqueo más largo | 686 ms | 64 ms |
| Primera visita: descarga total | 1740 KB | 532 KB |
| Primer «Enviar» | 264 ms | 64 a 80 ms |
| Portada quieta: CPU del proceso gráfico | 9,1 % | 4,9 % |
| Memoria gráfica estimada, página recorrida | 105 MB | 62 MB |

La imagen es la misma. De 60 pares de capturas, 53 no tienen diferencias apreciables. Los otros siete son portadas con la luz o el cerebro en otro instante y tres figuras con variaciones de hasta el 0,002 % de los píxeles.

Quedan por debajo del objetivo el LCP en un teléfono con red lenta, 3,4 s, y la nota de Lighthouse en móvil: 83 si Chrome ya ha visto la página y 62 si es nuevo, tres puntos menos que antes. Ver el apartado E.

## B. Antes y después

### Condiciones

| Dato | Valor |
|---|---|
| Equipo | Portátil con Intel Core i5-13500H, 15,7 GB de RAM y Windows 11 |
| Gráfica | NVIDIA RTX 4050 Laptop por hardware, salvo donde se indica Intel Iris Xe. Todas las pruebas, también Lighthouse, dibujaron por hardware |
| Navegador | Chrome 159 sin ventana, con un perfil nuevo en cada tanda |
| Servidor | `next build` y `next start` en local, por HTTP/1.1 y sin CDN |
| Escritorio | 1904 × 953 a densidad 1 |
| Portátil | 1440 × 900 a densidad 2 |
| Teléfono simulado | 390 × 844 a densidad 3, táctil y con la CPU cuatro veces más lenta. En la carga, además, 1,6 Mbps y 150 ms de latencia |

Repeticiones: cuatro en la primera visita, cinco en la carga y la caché llena, tres en el teléfono, en los artículos y en Lighthouse, y dos en el artículo del teléfono. Se da la mediana. Los recorridos, el reposo y la memoria son una pasada completa por versión. Los del contacto, dos.

Son medidas de laboratorio. No hay datos de visitas reales, así que INP no se puede dar: en su lugar se mide lo que tarda en verse la respuesta a cada pulsación. Las cifras de equipos, pantallas o tandas distintas no se comparan entre sí. Una diferencia de uno o dos fotogramas entre dos pasadas es ruido.

### Carga en escritorio

| Dato | Antes | Después | Mejora |
|---|---:|---:|---:|
| **Primera visita, Chrome recién instalado** | | | |
| FCP | 1000 ms | 552 ms | 45 % |
| LCP | 2484 ms | 2120 ms | 15 % |
| TBT | 107 ms | 0 ms | 100 % |
| Tarea más larga | 686 ms | 64 ms | 91 % |
| Trabajo del hilo principal | 1328 ms | 682 ms | 49 % |
| Aparece el cerebro, una medida | 1588 ms | 1331 ms | 16 % |
| CLS | 0 | 0 | — |
| Peticiones | 30 | 22 | 27 % |
| JavaScript inicial | 308 KB | 179 KB | 42 % |
| Imágenes | 1142 KB | 62 KB | 95 % |
| Peso total | 1740 KB | 532 KB | 69 % |
| Objetos de JavaScript en memoria | 6,6 MB | 4,9 MB | 27 % |
| **Visitas siguientes, sin caché** | | | |
| FCP | 112 ms | 100 ms | 11 % |
| LCP | 1604 ms | 1560 ms | 3 % |
| Tiempo de JavaScript | 109 ms | 62 ms | 43 % |
| Aparece el cerebro | 554 ms | 341 ms | 38 % |
| Peso total | 1277 KB | 532 KB | 58 % |
| **Con la caché llena** | | | |
| FCP | 76 ms | 68 ms | 11 % |
| LCP | 1532 ms | 1532 ms | 0 % |
| Trabajo del hilo principal | 364 ms | 290 ms | 20 % |

El peso inicial cuenta lo que llega sin tocar nada. Las capturas de los proyectos se descargan después, al moverse por la página.

### Carga en el teléfono simulado

| Dato | Antes | Después | Mejora |
|---|---:|---:|---:|
| FCP | 1064 ms | 1044 ms | 2 % |
| LCP | 3900 ms | 3444 ms | 12 % |
| TBT | 74 ms | 71 ms | 4 % |
| CLS | 0 | 0 | — |
| Peso total | 732 KB | 642 KB | 12 % |
| Peticiones | 22 | 21 | 5 % |

### Lighthouse 12.8.2, rendimiento

| Prueba | Nota | LCP | TBT | Speed Index |
|---|---:|---:|---:|---:|
| Escritorio, Chrome nuevo | 97 → 99 | 1,12 → 0,84 s | 13 → 0 ms | 1,13 → 0,96 s |
| Escritorio, página ya vista | 98 → 100 | 1,10 → 0,82 s | 0 → 0 ms | 0,75 → 0,59 s |
| Móvil, Chrome nuevo | 65 → 62 | 4,81 → 4,66 s | 690 → 877 ms | 2,85 → 2,63 s |
| Móvil, página ya vista | 82 → 83 | 4,81 → 4,66 s | 29 → 29 ms | 1,60 → 1,59 s |

La nota móvil con Chrome nuevo baja tres puntos por un bloqueo que aparece ahora en todas las pasadas. Ver el apartado E.

### Fluidez e interacción

| Dato | Antes | Después | Mejora |
|---|---:|---:|---:|
| **Escritorio** | | | |
| Primer descenso de toda la página | 46,6 fps | 49,4 fps | 6 % |
| Fotogramas perdidos en ese descenso | 48 | 38 | 21 % |
| Percentil 99 del fotograma | 200 ms | 133 ms | 33 % |
| Tareas largas en ese descenso | 2 | 0 | 100 % |
| Segundo recorrido, bajar y subir | 60 fps | 60 fps | 0 % |
| Percentil 95 del fotograma, segundo recorrido | 17 ms | 17 ms | 0 % |
| Llegar a las preguntas: bloqueo | 95 ms | 0 ms | 100 % |
| Llegar a Contacto: bloqueo | 293 a 300 ms | 0 ms | 100 % |
| Llegar a Contacto: fotogramas perdidos | 20 y 21 | 11 y 3 | — |
| Abrir una pregunta, respuesta más lenta | 64 ms | 64 ms | 0 % |
| Escribir en el formulario, tecla más lenta | 32 a 48 ms | 32 ms | — |
| Primer «Enviar» de un Chrome nuevo | 264 ms | 64 a 80 ms | 70 % |
| **Teléfono simulado** | | | |
| Desplazamiento de toda la página | 60 fps | 60 fps | 0 % |
| Llegar a las preguntas | 49,9 fps | 51,7 fps | 4 % |
| Construir las figuras: tareas largas | 5 | 2 | 60 % |
| Primer «Enviar» de un Chrome nuevo | 184 ms | 64 ms | 65 % |

### Reposo y GPU

La portada quieta sigue dibujando el cerebro a 60 fps: 180 dibujos por segundo antes y después. En las demás secciones no se dibuja nada en reposo ni con la pestaña oculta.

| Portada quieta | Antes | Después | Mejora |
|---|---:|---:|---:|
| **RTX 4050, escritorio** | | | |
| CPU de la página | 7,1 % | 5,8 % | 18 % |
| CPU del proceso gráfico | 9,1 % | 4,9 % | 46 % |
| Ocupación de la gráfica | 30 % | 22,9 % | 24 % |
| **Iris Xe, portátil** | | | |
| CPU de la página | 9,8 % | 6,5 % | 34 % |
| CPU del proceso gráfico | 9,4 % | 3,9 % | 59 % |
| Ocupación de la gráfica | 12,8 % | 8,9 % | 30 % |

El porcentaje de CPU es el de un núcleo. La ocupación de la gráfica depende de la frecuencia a la que esté en ese momento, así que solo orienta.

### Desarrollo y producción

Medido solo después de los cambios, con dos cargas en el puerto 3000. Parte de la lentitud que se nota al desarrollar no llega a producción.

| Dato | Desarrollo | Producción |
|---|---:|---:|
| Respuesta del servidor | 391 ms | 12 ms |
| FCP | 724 ms | 100 ms |
| LCP | 2272 ms | 1560 ms |
| JavaScript | 907 KB | 179 KB |

## C. Resultados por sección

### Portada y cerebro

**Problemas.** Un trazado de Chrome de la primera visita mostró tres causas encadenadas:

- La primera vez que Chrome pinta la luz del hero compila sus degradados y sus máscaras, unos 100 ms por tanda. Los guarda y no lo repite, tampoco al reiniciarse. En ese momento la página creaba dos contextos de WebGL, uno para comprobar si existía y otro para dibujar. Cada uno detenía el hilo principal hasta que la gráfica terminaba: una tarea de 686 ms.
- Con ese retraso el lienzo no llegaba a los 1,5 s. La reserva se activaba y se descargaban también los 463 KB del póster, que nadie veía.
- React retiene hasta 300 ms lo que llega por `Suspense`, y el cerebro se cargaba así.

Con la página quieta, los haces de luz se movían en cada fotograma y obligaban a recomponer toda la ventana 60 veces por segundo, aunque avanzaran centésimas de píxel.

**Cambios.**

- `calm.ts` espera a la primera pintura y a seis fotogramas a su ritmo, con un máximo de 900 ms, antes de crear la escena.
- El contexto con el que se comprueba WebGL 2 es el que después dibuja.
- La escena usa WebGL 2 sin Three.js: tres pasadas con los mismos sombreadores y las mismas matrices. Son 129 KB menos de JavaScript.
- La luz aparece un fotograma después del logo y sus tres movimientos comparten un compás de 125 ms. Cada paso mide menos de 0,4 px sobre un degradado difuso.
- Si la calidad bajó por un momento de carga, al volver a la portada se prueba de nuevo completa, dos veces como máximo.
- La onda del botón principal pierde un `border-radius` que no recortaba nada visible. Ver Contacto.

**Comprobación visual.** Se compararon el cerebro anterior y el nuevo, fotograma a fotograma. Quieto, a densidad 1 y 2, difiere el 0,0001 % de los valores. En movimiento, los fotogramas 20, 60 y 100 son idénticos y en el 140 difiere el 0,0001 %. Densidad de partículas, resolución, luz y sombra no cambian. La luz del hero se comparó en seis instantes iguales: la diferencia media es de 0,2 niveles sobre 255.

### Proyectos

**Problema.** Al abrir la página se descargaban las cinco capturas y la onda de las pantallas en reposo, aunque solo se viera el hero. Competían con las fuentes y con el póster.

**Cambio.** Al inicio solo se pide la captura que está delante. Las demás llegan con el primer movimiento del puntero, el primer toque o la primera tecla, o en cuanto asoma el muro (`use-supply.ts`). Las imágenes son las mismas, con los mismos anchos y la misma calidad.

El giro, el arrastre y el desplazamiento ya iban a 60 fps y no se han tocado.

### Preguntas frecuentes

**Problemas.** Al llegar, la sección pedía variables de unos sombreadores que aún se estaban compilando: tareas de hasta 134 ms. En un teléfono, los cuerpos de las siete figuras se construían en piezas de hasta 69 ms. Fuera de pantalla conservaba 65,5 MB de memoria gráfica.

**Cambios.**

- No dibuja hasta que los sombreadores están compilados.
- Cada cuerpo se construye por partes, de 8 ms como máximo en los ratos libres y de 4 ms por fotograma si ya se ha pulsado la pregunta.
- Al salir de pantalla suelta la hoja de dibujo y el mapa de profundidad, y los recupera al volver. Lo que se ve sigue en el lienzo.
- La copia de las superficies en la memoria de JavaScript se suelta tras subirlas a la gráfica.

Las siete figuras, la fibra y la bocina conservan geometría, trama, resolución y tiempos.

### Contacto

**Problemas.** Dos tareas largas al llegar, con unos 300 ms de bloqueo, por la misma causa que en las preguntas. El worker que teje las fibras seguía vivo después de terminar. Y el primer «Enviar» de cada instalación de Chrome tardaba 264 ms en responder, con menos de 4 ms de JavaScript.

Ese retraso se aisló quitando los efectos de uno en uno, cada vez en un Chrome nuevo. Era la onda de la pulsación: la gráfica preparaba en ese momento un degradado recortado en círculo.

**Cambios.**

- Espera a `calm()` y a los sombreadores antes de dibujar.
- Suelta 10 MB de memoria gráfica fuera de pantalla y despide al worker cuando acaba.
- La onda deja de recortarse. Su degradado ya termina en el mismo borde: comparada con la anterior, difiere en 1 nivel sobre 255 como máximo.

**Nota sobre la medida.** Una primera lectura daba 1336 ms al enviar, igual antes y después. Un trazado mostró que los fotogramas con el texto llegaban a la pantalla entre 14 y 68 ms después de cada tecla: Chrome anota tarde algunas teclas anteriores al clic. El medidor cuenta ahora solo las pulsaciones hechas desde el envío.

### Pie de página

**Problema.** Medir el surco de las letras ocupaba el hilo principal entre 50 y 100 ms.

**Cambio.** Lo hace un worker, que se despide al terminar. El lienzo aparece ya tallado. El dibujo no cambia.

### Artículos

No necesitaban cambios y no se han tocado. Ninguno carga WebGL.

| Artículo de FDI | Antes | Después |
|---|---:|---:|
| LCP en escritorio | 120 ms | 116 ms |
| LCP con la caché llena | 64 ms | 64 ms |
| TBT en escritorio | 0 ms | 0 ms |
| LCP en el teléfono con red lenta | 2864 ms | 2872 ms |
| Peso en escritorio | 553 KB | 553 KB |

En el teléfono, el LCP es la captura del proyecto, de 183 KB, que ya se pide con prioridad alta. Al llegar desde el muro ya está descargada. Se comprobaron la ida y la vuelta con la portada, el ciclo de los cinco artículos, Atrás y la posición del muro al regresar.

### Memoria

Se recorrió la página cuatro veces en la misma pestaña: las siete preguntas, el formulario completo, el envío, otro mensaje, el pie y vuelta al principio, con recogida de basura antes de cada lectura. La memoria crece en la primera vuelta, porque se crean las escenas, y después se estabiliza. No hay contextos, escuchas ni documentos que se acumulen: cuatro contextos de WebGL y 387 escuchas en todas las vueltas. Cada vuelta deja cuatro nodos más en el documento, antes y después, sin efecto apreciable.

| Memoria | Antes, vuelta 1 y 4 | Después, vuelta 1 y 4 |
|---|---:|---:|
| Objetos de JavaScript | 6,9 y 7,2 MB | 5,3 y 5,7 MB |
| Con los datos de las escenas | 23,2 y 23,6 MB | 13,4 y 13,7 MB |
| Gráfica, estimada por los recursos creados | 105,1 y 105,1 MB | 61,8 y 61,9 MB |
| Gráfica del proceso de Chrome, según Windows | 469 y 435 MB | 456 y 429 MB |

La última fila incluye las capas, las imágenes y las cachés del navegador, y varía de una lectura a otra más que la diferencia. Por eso no se cuenta como mejora.

## D. Cambios técnicos

| Archivo | Cambio |
|---|---|
| `components/home/calm.ts` | Nuevo. Espera a que la gráfica vaya al día |
| `components/home/errand.ts` | Nuevo. Encargos a un worker, de uno en uno |
| `components/home/brain/scene/stage.ts`, `brain-scene.ts`, `shaders/` | WebGL 2 sin Three.js y recuperación de la calidad |
| `components/home/brain/scene/pose.ts`, `context.ts` | Nuevos. Matrices de cada pose y contexto único |
| `components/home/brain/use-live-scene.ts`, `BrainStage.tsx`, `BrainCanvas.tsx` | Carga del cerebro sin `next/dynamic`, con el código en paralelo a la espera |
| `components/home/light.module.css` | Compás común de la luz |
| `components/home/brain/brain.module.css` | Tamaño del lienzo del cerebro |
| `components/home/sinapsis/sinapsis.module.css` | Onda del botón sin recorte |
| `components/home/projects/wall/use-supply.ts` | Nuevo. Orden de descarga de las capturas |
| `components/home/faq/relief/` | Espera de los sombreadores, construcción por partes y memoria fuera de pantalla |
| `components/home/contact/sculpture/` | Lo mismo para el sobre. Worker que se despide |
| `components/home/footer/name/groove.worker.ts`, `layout.ts` | Nuevos. El surco, fuera del hilo principal |
| `tests/performance.test.mjs`, `fake-gl.mjs` | Trece pruebas que protegen lo anterior |
| `scripts/perf/` | Mediciones reproducibles. No forma parte de la página |

No se ha añadido, actualizado ni retirado ninguna dependencia. `three` sigue en el proyecto: las figuras usan su Earcut, y los guiones y las pruebas, sus matrices. No se ha recomprimido ni borrado ningún recurso. Los textos, las rutas, los idiomas y los metadatos son los mismos.

### Decisiones

- **LCP del escritorio.** Lo marca el titular, que termina de aparecer hacia los 1,6 s porque así está diseñada la apertura. Adelantarlo mejoraría la nota y cambiaría la entrada. No se ha tocado.
- **Póster del teléfono.** Son 208 KB que ya se piden con prioridad alta. Recomprimirlo diluye las partículas pequeñas, así que se conserva.
- **OffscreenCanvas.** Dibujar en otro hilo obligaría a rehacer la comunicación de las cuatro escenas con el puntero y el formulario. Con el tiempo de JavaScript por fotograma actual, no compensa.
- **Contextos por adelantado.** Crear los de las secciones inferiores antes de llegar a ellas quitaría parte de la espera y ocuparía memoria a quien no baja. Se descartó.

### Comprobaciones

- `npm run lint`, el chequeo de tipos y la compilación de producción, sin errores ni avisos. Las 84 pruebas pasan contra esa compilación.
- 60 pares de capturas en estados equivalentes: escritorio, portátil a densidad 2 con movimiento reducido, tableta, teléfono vertical y teléfono apaisado, repartidos entre español e inglés.
- Recorrido funcional en Chrome, en los dos idiomas: muro con desplazamiento, teclado, puntos, paneles y arrastre. Las siete preguntas, también seis seguidas sin esperar. Formulario vacío, con error, con fallo, enviado y repetido. Pie, artículos, menú táctil y giro del teléfono.
- En español, además, sin WebGL 2, con el contexto perdido, con la pestaña oculta y con cuatro tamaños y densidades de ventana seguidos.
- Consola sin errores ni avisos, también en el servidor de desarrollo.

### Cómo repetir las mediciones

Compilar y servir en un puerto libre. Después:

```powershell
node scripts/perf/measure.mjs http://localhost:3100 first,load,travel,faq,contact,rest,memory antes.json
```

```powershell
node scripts/perf/compare.mjs antes.json despues.json lcp,fps,total
```

`measure.mjs` explica sus opciones al principio del archivo. Medir siempre producción, con el equipo enchufado y sin otras tareas, y comparar solo tandas con las mismas condiciones.

## E. Riesgos y oportunidades

**Lo que queda por debajo del objetivo**

- **LCP del teléfono con red lenta.** Son 3,4 s y el objetivo es 2,5. Lo marca el póster del cerebro, de 208 KB. Un archivo de 768 px para pantallas de densidad 2 o menor ahorraría 65 KB a cambio de una pérdida leve en el grano, de 0,3 a 0,9 dB según el tamaño. No se ha hecho: afecta a la nitidez y necesita aprobación.
- **Primer descenso en un Chrome nuevo.** El navegador compila los degradados y las máscaras de cada sección la primera vez que los ve y pierde fotogramas mientras tanto: por eso ese recorrido queda en 49 fps y los siguientes van a 60. Lo mismo pasa la primera vez que se señala una opción del menú. Evitarlo del todo exigiría simplificar la luz de las secciones, que es un cambio visual.
- **Lighthouse en móvil.** La nota es 83 con la página ya vista y 62 en un Chrome nuevo. En los dos casos pesa el LCP del póster. En el segundo se suma un TBT de 877 ms que procede de una sola tarea. Un trazado de esa carga muestra que Chrome desmonta en ella la página en blanco anterior mientras la gráfica prepara los degradados, y los observadores de tareas largas de la propia página no la registran. En cuatro cargas con Chrome nuevo dio 780, 38, 690 y 59 ms antes, y 805, 877, 888 y 879 después: antes aparecía la mitad de las veces y ahora, siempre. La explicación más probable es que la página pinta antes y coincide con ese desmontaje, pero no está demostrada. En esa prueba concreta la nota baja, y no se ha hecho nada para esquivarlo. Conviene contrastarla con PageSpeed Insights después de publicar.

**Lo que no se ha podido comprobar**

- Teléfonos y tabletas reales, Safari y Firefox. Todo se midió en Chrome y en un solo equipo.
- La ampliación de texto del navegador. Se probaron densidades de 1 a 3, no el zoom.
- Datos de visitas reales. Conviene revisar LCP, INP y CLS con usuarios después de publicar.
- El servidor de producción. En local se usa HTTP/1.1, que reparte la red entre todos los archivos. Con HTTP/2 o HTTP/3 el navegador puede adelantar el póster y las fuentes.

**Al cambiar la página**

- El cerebro depende ahora de código propio de WebGL 2. Si cambian la pose, la cámara o los sombreadores, seguir el mantenimiento de `DESIGN.md` y pasar `tests/performance.test.mjs`.
- El lienzo del cerebro toma su tamaño de `brain.module.css`. Antes se lo daba Three.js. Una prueba lo comprueba.
- Las pruebas automáticas no abren un navegador. Tras tocar una escena, compararla también a la vista y repetir las mediciones.
