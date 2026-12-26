# Mindware Labs · Rendimiento, segunda fase

Diciembre de 2026. «Inicio de fase 2» es el commit `9c56ff2`, que ya incluye la primera fase y las transiciones entre secciones. «Después de fase 2» es la misma página con los cambios de este documento. [PERFORMANCE.md](PERFORMANCE.md) se conserva como registro de la primera fase. Los resultados sin procesar están en `scripts/perf/results/phase-2/`.

## A. Resumen

La primera fase dejó un problema que parecían varios: la nota baja de Lighthouse móvil, los saltos del primer descenso y las llegadas a cada sección tenían la misma causa. La primera vez que Chrome pinta un tipo de degradado, sombra o máscara, la gráfica compila un programa y mientras tanto no entrega fotogramas. Ahora la portada estrena menos programas al cargar y prepara el resto en calma, antes de que haga falta.

| Lo principal, con un Chrome nuevo | Inicio de fase 2 | Después de fase 2 |
|---|---:|---:|
| Lighthouse móvil | 61 | 77 |
| TBT en Lighthouse móvil | 994 ms | 314 ms |
| LCP del teléfono con red lenta | 3432 ms | 3108 ms |
| Primer descenso, desde los 9 s de cargar | 49,8 fps | 58,1 fps |
| Bajar con prisa, desde los 9 s: peor parón | 450 ms | 50 ms |
| Pulsar seis preguntas seguidas nada más llegar, teléfono: peor parón | 270 ms | 36 ms |
| Datos de JavaScript tras diez vueltas (ArrayBuffer) | 14,1 MB | 9,4 MB |

La imagen es la misma: ver el apartado G.

**Lo que no llega o empeora**

- **Objetivos móviles.** Lighthouse queda en 77 y no en 90, el TBT en 314 ms y no en 200, y el LCP con red lenta en 3,1 s y no en 2,5. El apartado H explica qué falta.
- **Los primeros seis segundos.** El ensayo empieza tres segundos después de cargar y termina hacia los 6,5. Quien baja con prisa a los 3 s encuentra la página como antes, unos 36 fps. Quien va en ese momento a las preguntas pierde 14 fotogramas en lugar de 6.
- **Del pie a Proyectos en el teléfono, a los 3 s.** El peor parón pasa de 460 a 515 ms. A los 9 s baja de 516 a 221.
- **Memoria gráfica estimada.** Sube 5 MB en escritorio y 6 en el teléfono, porque las siete figuras quedan preparadas.
- **Una pausa en reposo.** Mientras ensaya, el cerebro se detiene una vez unas 16 centésimas. Solo ocurre en la primera visita.
- **FCP del teléfono con red lenta.** Sube de 1348 a 1488 ms.
- **Trabajo del procesador en el teléfono.** Sube de 1,3 a 2,2 s con la CPU cuatro veces más lenta. Es el ensayo, repartido después de cargar. La tarea más larga sigue igual, 112 ms.

## B. Diagnóstico

| Pendiente de la fase 1 | Qué se ha visto | Prueba |
|---|---|---|
| Lighthouse móvil baja de 65 a 62 | Una tarea sin autor, de entre 1212 y 1641 ms con la CPU simulada, pesa más que todas las demás juntas. No es código de la página | Tareas largas de Lighthouse y trazas de Chrome con las categorías de la gráfica |
| Primer descenso a 49 fps | Las esperas ocurren en el proceso gráfico, no en la página. La mayor, al asomar el muro | Traza del descenso: solo una tarea de página pasa de 16 ms |
| LCP del teléfono | El póster comparte la red con las fuentes, el JavaScript y una captura que nadie ve todavía | Desglose: 144 ms hasta pedirlo, 2993 de descarga y 146 de dibujo |
| Figuras de las preguntas | Hay piezas indivisibles de hasta 19,5 ms en Node: ningún reparto en partes de 4 u 8 ms las hace caber | Medida pieza a pieza de las siete escenas |
| Cerebro a 60 fps en reposo | El coste por fotograma ya es bajo. Lo que sobra son fotogramas en pantallas de 120 y 144 Hz | Temporizador de la gráfica y conteo de dibujos |
| Cuatro nodos más por vuelta | Es el historial de deshacer de Chrome al escribir en el formulario | Ocurre igual en una página vacía con un campo, y no ocurre si el texto se pone por código |

## C. Causas y evidencias

### Los programas de pintura de Chrome

Chrome 159 pinta con Skia Graphite. Cada combinación nueva de estos elementos es un programa distinto:

- tipo de degradado, lineal o radial;
- número de pasos: hasta 4, hasta 8 o más de 8, contando los que el navegador añade en 0 y en 100 %;
- espacio de color: `rgb()` y `color-mix(in oklab)` no comparten programa;
- recorte: rectángulo, esquinas redondeadas o máscara, y si el borde cae en un píxel entero;
- destino: color, solo opacidad, con suavizado múltiple o repintado de una parte.

Una tanda nueva cuesta entre 20 y 200 ms. Los que caen en la misma se compilan a la vez. Los de capas distintas, uno tras otro. Chrome guarda el resultado en disco, así que solo pasa la primera vez que un navegador ve la página.

### Por qué bajó la nota de Lighthouse móvil

Al abrir una página, Chrome cierra la anterior, que en la prueba está en blanco. Para hacerlo, el hilo principal espera a que la gráfica termine todo lo encargado (`LayerTreeHost` → `ProxyMain::Stop`). Si la portada acaba de estrenar decenas de programas, la espera es larga y Lighthouse la cuenta como bloqueo. En la fase 1 la página empezó a pintar antes, y desde entonces el cierre coincide siempre con la gráfica ocupada. Antes, a veces llegaba tarde y se libraba.

Con menos programas al cargar, esa tarea pasa en Lighthouse de 1212–1641 a 554–644 ms. En cuatro parejas de trazas del teléfono simulado, la espera fue de 352, 353, 548 y 566 ms antes, y de 1 o 2 ms después. En una quinta pareja salió al revés, 0 y 300 ms: depende de si el cierre coincide con una tanda.

Es un comportamiento de Chrome de escritorio con esta gráfica. En un teléfono real el compilador es otro, así que esta parte de la nota no dice nada seguro sobre él.

### Por qué el primer descenso iba a saltos

El muro es la primera sección que asoma, con 78 px de desplazamiento. En ese fotograma Chrome pinta a la vez las sombras, las máscaras del revelado, los reflejos y los degradados de cinco paneles que nunca había visto. La gráfica tardaba entre 180 y 230 ms. Después había esperas menores con las capturas, la línea de proyectos y el formulario.

### Por qué sube el FCP del teléfono

Las dos fuentes pesan 24 KB menos y llegan antes: con red lenta están listas hacia los 1,46 s y no hacia los 1,93. El navegador compone entonces el texto con ellas antes de la primera pintura, y no después. Lo primero que se ve sale unos 140 ms más tarde, pero ya con su letra. Lighthouse, que simula la red, da el mismo FCP en las dos versiones: 1206 ms.

## D. Mejoras implantadas

### Luz con menos programas

La luz del hero, del cerebro, de Contacto y del pie, y la de la transición entre secciones, usa `rgb()` y entre 5 y 8 pasos. Los añadidos caen en la recta que ya había entre sus vecinos: no cambian el color y evitan una segunda clase de programa. Los degradados de 9 pasos, el del haz cercano y el del reflejo de las pantallas en reposo, se reparten en dos mitades que se tocan. En el reflejo, esa división redujo de 627 a 417 ms la espera de la gráfica al bajar con prisa.

Archivos: `app/globals.css`, `components/home/light.module.css`, `hero.module.css`, `brain/brain.module.css`, `contact/light.module.css`, `contact/sculpture/sculpture.module.css`, `footer/light.module.css`, `passage/passage.css` y `projects/wall/rest.module.css`.

### Ensayo en calma

`components/home/rehearsal/` pinta sin que se vean seis piezas de lo que hay más abajo, de una en una, cuando la portada ya ha terminado su entrada. Van en una capa propia con una milésima de opacidad, que no altera ningún color. Con opacidad cero Chrome no las pinta.

- **Dos pasos.** Cada pieza se pinta quieta y después moviéndose, porque repintar una parte encima de lo pintado usa otra variante de cada programa. Sin el segundo paso, el descenso perdía 367 ms; con él, 133.
- **Medio píxel.** La línea de proyectos avanza de medio en medio píxel, porque entre dos píxeles usa otro programa, el mismo que los reflejos de las pantallas que giran. Es lo que quita el último salto al bajar con prisa.
- **No estorba.** No descarga nada, no la ven el teclado ni los lectores de pantalla, espera si se mueve el puntero y se retira con el primer desplazamiento, toque, clic o tecla.

La primera versión tenía un fallo que descubrió la propia batería: la copia de la captura, aunque invisible, contaba como el elemento más grande de la portada, y el LCP de escritorio subía de 2,0 a 3,7 s. Ahora solo asoma una franja de 2 px de las piezas con imagen, y se mueven con `translate`, que no cuenta como salto. El LCP y el CLS son los de antes.

**Coste.** Entre los 3 y los 6,5 s se pierden unos 300 ms de fotogramas del cerebro, con una pausa máxima de 158. Es el precio de que no se pierdan al bajar. Solo se paga en la primera visita: después, los programas están guardados.

### Figuras en un worker

Un worker construye los cuerpos de las siete escenas y los entrega sin copiarlos. Atiende primero la respuesta que se ha pedido y se salta las intermedias si se pulsan varias seguidas. Las superficies no dependen del tamaño, así que se hacen una vez y sirven tras girar el teléfono. Una prueba comprueba que cada número es idéntico al que hacía la página. En una columna, las copias de varias respuestas abiertas se hacen de una en una.

Archivos nuevos: `faq/relief/foundry.ts`, `figures/cast.worker.ts` y `figures/scenes.ts`. Cambian `studio.ts`, `relief.ts`, `solids.ts`, `sculptor.ts`, `landscape.ts` y `errand.ts`.

### Escenas por turnos

`calm()` es ahora una cola. Si el pie y Contacto se acercan a la vez, el segundo contexto de WebGL se crea cuando el primero ya va a su ritmo. Archivo: `components/home/calm.ts`.

### Fuentes repartidas

Cada fuente se separa en lo que se escribe en español e inglés y el resto de letras latinas, que solo se descarga si alguna aparece. Los dibujos, el interletraje y los ejes son los originales, que se conservan. La carga baja de 95 a 70 KB. Archivos: `scripts/fonts/split.py`, `app/layout.tsx`, `components/home/newsreader.ts`, cuatro fuentes en `app/fonts/` y las hojas que usan la cursiva.

### Capturas según la intención

La captura del primer proyecto se pide al terminar la carga, no durante ella. Sus vecinas, al empezar a desplazarse. Las demás, al asomar el muro o al señalar un enlace que lleva a él. Mover el puntero por la portada ya no descarga nada. Con ahorro de datos o red lenta solo se piden las vecinas y la onda. Archivos: `projects/wall/use-supply.ts` y `turn.ts`.

### Cerebro en pantallas rápidas

En pantallas de 120 Hz o más, y solo mientras nadie toca la pieza, se dibuja uno de cada dos o más fotogramas, sin bajar de 60 por segundo. La entrada, el puntero y las pulsaciones usan todos. De 60 a 119 Hz no cambia nada: siempre hay un impulso cruzando la corteza y a 30 fps se notaría. Los valores que no cambian se envían a la gráfica una vez y no en cada fotograma. Archivos: `brain/scene/rhythm.ts`, `brain-scene.ts`, `motion.ts`, `pulses.ts` y `stage.ts`.

### Mediciones

`scripts/perf/` se reorganizó según los criterios de esta fase:

- la mediana promedia los dos valores centrales cuando son pares, y cada dato lleva su mínimo y su máximo;
- los fotogramas se cuentan contra el ritmo real de la pantalla, y se separan los que pide la página de los que el navegador presenta, que salen de una traza;
- el bloqueo propio se da aparte del TBT de Lighthouse, con su ventana;
- la memoria distingue objetos de JavaScript, ArrayBuffer, estimación de WebGL y proceso gráfico según Windows;
- `--settle` elige cuántos segundos se espera antes de empezar y `beat` anota el ritmo con una página vacía;
- las pulsaciones fallan si algo tapa el control, en lugar de caer en el vacío;
- `visual/` captura la página en estados fijos y compara dos versiones píxel a píxel.

### Experimentos descartados

| Experimento | Resultado | Decisión |
|---|---|---|
| Calcular el grano del cerebro una vez y guardarlo en la gráfica | RTX 4050: 0,54 → 0,68 ms por fotograma. Iris Xe: 0,79 → 0,79 ms | Descartado: no ahorra |
| Pasar a la clase de 5 a 8 pasos los demás degradados del muro y de la línea | Primer descenso en escritorio: 717 → 850 ms perdidos. Primer salto del pie a Proyectos en el teléfono: sin mejora | Descartado |
| Repetir pasos al final de los degradados para igualar su clase | Chrome los elimina | Se usan pasos intermedios |
| Dar capa propia al disco o al icono del botón principal | Quita un salto de 150 ms al acabar la apertura, pero el borde del disco pierde nitidez a densidad 1,25 y en el teléfono mide un píxel menos | Retirado: se ve |
| `content-visibility: auto` en las secciones de abajo | El FCP del teléfono no baja: entre 1108 y 1440 ms, frente a 1028 y 1496 | Descartado |
| Mover la luz con un reloj propio | Ahorraría un 1 % de un núcleo y obligaría a llevar la animación en JavaScript | No compensa |
| Ensayar todo el muro a la vez | Peor que por piezas: 566 frente a 282 ms de espera al bajar | Descartado |
| Ensayar todas las piezas en franja, o todas a medio píxel | La franja en las que no llevan imagen pierde preparación. El medio píxel en todas alarga el ensayo a 393 ms | Cada ajuste, solo donde hace falta |
| Construir el sobre de Contacto en un worker | Tarda entre 1,4 y 1,8 ms en la página | No compensa |
| Bajar el cerebro a 30 o 45 fps en pantallas de 60 Hz | Siempre hay un impulso en marcha, a unos 200 px por segundo | No se hace: se vería |
| Recomprimir sin pérdida la máscara de la entrada | Ahorra 3,6 KB | No compensa |
| Incrustar el CSS en el HTML (`experimental.inlineCss`) | No se midió. Repetiría 30 KB en cada página y la opción es experimental | No se hace |

## E. Resultados por sección

Cada celda da el valor al inicio de la fase 2 y después. «A los 3 s» es lo antes que puede bajar alguien que lee el titular. «A los 9 s», con el ensayo terminado. Siempre con un Chrome nuevo.

### Portada y cerebro

| Dato, escritorio | Inicio de fase 2 | Después |
|---|---:|---:|
| Bloqueo de toda la carga | 79 ms (0–225) | 0 ms |
| Tarea más larga | 129 ms (0–275) | 0 ms |
| Trabajo del hilo principal | 501 ms (429–627) | 397 ms (389–458) |
| LCP | 1976 ms (1708–2112) | 2012 ms (1832–2056) |

El LCP de escritorio es el titular y depende de la apertura, que no se ha tocado. La diferencia cabe en la dispersión.

En reposo a 60 Hz el gasto es el mismo que antes. En pantallas muy rápidas baja: con Chrome sin límite de fotogramas, el cerebro pasaba de 533 a 607 dibujos por segundo con la gráfica integrada al 92 %, y ahora se queda en 61 al 10 %. En la RTX 4050, de más de 3000 al 96 % a 61 al 13–15 %.

### Proyectos

| Recorrido | A los 3 s | A los 9 s |
|---|---:|---:|
| Primer descenso, escritorio: fps | 50,8 → 55,8 | 49,8 → 58,1 |
| · peor parón | 200 → 133 ms | 200 → 34 ms |
| · fotogramas perdidos | 37 → 17 | 42 → 8 |
| Bajar y subir con prisa, escritorio: fps | 35,5 → 35,9 | 35,3 → 55,2 |
| · peor parón | 483 → 517 ms | 450 → 50 ms |
| Cambios de sentido seguidos, escritorio: fps | 60 → 60 | 59,8 → 60 |
| Primer descenso, teléfono: fps | 49 → 50,6 | 47,4 → 51,9 |
| · peor parón | 158 → 128 ms | 174 → 72 ms |

A los 3 s, bajar con prisa no mejora: el ensayo acaba de empezar y el gesto lo termina.

### Preguntas frecuentes

| Dato | Inicio de fase 2 | Después |
|---|---:|---:|
| Llegar, escritorio, a los 3 s: fotogramas perdidos | 6 (4–17) | 14 (12–26) |
| Llegar, escritorio, a los 9 s: peor parón | 125 ms | 19 ms |
| Llegar, teléfono, a los 3 s: peor parón | 88 ms (73–109) | 143 ms (125–177) |
| Pulsar seis seguidas nada más llegar, teléfono: fps | 51,3 | 55,3 |
| · peor parón | 270 ms (254–443) | 36 ms (36–54) |
| · fotogramas perdidos | 29 | 7 |
| Respuesta más lenta a una pulsación, escritorio | 56 ms | 72 ms |
| Respuesta más lenta a una pulsación, teléfono | 120 ms | 128 ms |

Llegar justo a los 3 s empeora: la gráfica termina la pieza del ensayo que ya había empezado mientras la sección aparece. La primera respuesta puede tardar un fotograma más, porque el worker la entrega al siguiente. Todas siguen por debajo de 200 ms.

### Contacto y pie de página

| Dato, escritorio | Inicio de fase 2 | Después |
|---|---:|---:|
| Llegar a Contacto a los 3 s: peor parón | 158 ms (70–178) | 175 ms (155–178) |
| Llegar a Contacto a los 9 s: peor parón | 150 ms | 17 ms |
| Escribir, a los 9 s: fps | 60 | 60 |
| Enviar y confirmar, a los 9 s: peor parón | 50 ms | 33 ms |
| Enviar: respuesta más lenta, a los 3 s | 88 ms | 88 ms |

El sobre, las fibras, el surco y las letras no se han tocado: en la página cuestan entre 1 y 2 ms y no hay tareas largas al escribir ni al enviar. El pie se prepara dentro del ensayo.

### Paso entre secciones

| Primera vez que se usa cada enlace | A los 3 s | A los 9 s |
|---|---:|---:|
| Inicio, escritorio: fps | 48,7 → 52,7 | 47,4 → 55,2 |
| Proyectos, escritorio: fps | 49,2 → 49,8 | 48 → 55,5 |
| · peor parón | 94 → 89 ms | 124 → 35 ms |
| Preguntas y Contacto, escritorio: fps | 56 → 56 | 56 → 56 |
| Proyectos, teléfono: fps | 28,4 → 27,2 | 22,8 → 49,3 |
| · peor parón | 460 → 515 ms | 516 → 221 ms |

El enlace a Proyectos en el teléfono es el tramo más lento de la página si se usa enseguida, y ahí el parón crece: 55 ms en la tabla y 39 en la tanda principal. Se probó a igualar los degradados que faltaban y no cambió nada, así que se dejó como estaba. La segunda vez, todos los enlaces van igual que antes.

La transición libera sus capturas al terminar y al interrumpirse. Pulsar varias veces no deja transiciones pendientes: lo comprueban las pruebas de `tests/passage.test.mjs`.

### Artículos

Diez vueltas de entrar y salir de los artículos. En las dos versiones la memoria se estabiliza en la tercera y ya no crece: 10,8 MB de objetos, 3684 nodos y 2367 eventos, que son las páginas que Chrome guarda para volver atrás. No quedan contextos ni workers.

## F. Comparación

### Evolución

| Métrica | Antes de fase 1 | Después de fase 1 | Inicio de fase 2 | Después de fase 2 |
|---|---:|---:|---:|---:|
| Lighthouse escritorio | 97 | 99 | 99 | 99 |
| Lighthouse móvil | 65 | 62 | 61 (58–62) | 77 (75–79) |
| LCP escritorio | 2484 ms | 2120 ms | 1976 ms | 2012 ms |
| LCP móvil, red lenta | 3900 ms | 3444 ms | 3432 ms | 3108 ms |
| FCP escritorio | 1000 ms | 552 ms | 412 ms | 440 ms |
| FCP móvil, red lenta | 1064 ms | 1044 ms | 1348 ms ¹ | 1488 ms ¹ |
| TBT, Lighthouse móvil | 690 ms | 877 ms | 994 ms | 314 ms |
| CLS | 0 | 0 | 0 | 0 |
| Latencia de interacción: primer «Enviar» | 264 ms | 64–80 ms | 88 ms ² | 88 ms ² |
| FPS primer recorrido | 46,6 | 49,4 | 50,8 | 55,8 a los 3 s, 58,1 a los 9 s |
| FPS recorridos posteriores | 60 | 60 | 60 | 60 |
| Fotogramas perdidos, primer descenso | 48 | 38 | 37 | 17 a los 3 s, 8 a los 9 s |
| Percentil 95, primer descenso | 33,2 ms | 33,4 ms | 30 ms | 17 ms |
| Percentil 99, primer descenso | 200 ms | 133 ms | 117 ms | 34 ms |
| CPU en reposo, página | 7,1 % | 5,8 % | 5,0 % | 5,0 % |
| CPU en reposo, proceso gráfico | 9,1 % | 4,9 % | 4,6 % | 4,6 % |
| GPU en reposo ³ | 30 % | 22,9 % | 20,2 % | 18,8 % |
| Memoria de JavaScript, vuelta 4 | 7,2 MB | 5,7 MB | 6,0 MB | 5,4 MB |
| Memoria gráfica estimada ⁴ | 105 MB | 62 MB | 52 MB | 57 MB |
| Peso inicial | 1740 KB | 532 KB | 533 KB | 511 KB |
| JavaScript inicial | 308 KB | 179 KB | 181 KB | 182 KB |
| Solicitudes de red | 30 | 22 | 22 | 23 |

**Qué se puede comparar.** Las dos últimas columnas se midieron juntas y alternadas: comparar esas. Las dos primeras son de otro día, con la mediana y el recuento de fotogramas anteriores. Sirven para ver la tendencia, no para restar.

1. En la fase 1 se midió con un Chrome que ya había visto la página. Medido así, ahora sale 1040 → 1196 ms.
2. La respuesta más lenta de todo el envío, no solo la de la pulsación.
3. Depende de la frecuencia de la gráfica en cada momento. No es una mejora demostrada.
4. Suma de lo que cada escena pide a WebGL, no memoria física. Sube en las preguntas, porque las superficies de las siete figuras se quedan preparadas: 5 MB en escritorio y 6 en el teléfono. A cambio hay 4,7 MB menos de ArrayBuffer.

### Condiciones

| Dato | Valor |
|---|---|
| Equipo | Intel Core i5-13500H, 16 GB de RAM, Windows 11 |
| Gráfica | NVIDIA RTX 4050 Laptop a 60 Hz. Intel Iris Xe donde se indica |
| Navegador | Chrome 159 sin ventana y con un perfil nuevo en cada repetición |
| Servidor | `next build` y `next start`, por HTTP/1.1. Una copia de cada versión en un puerto distinto |
| Escritorio | 1904 × 953 a densidad 1 |
| Teléfono simulado | 390 × 844 a densidad 3, táctil y con la CPU cuatro veces más lenta. En la carga, además, 1,6 Mbps y 150 ms de latencia |
| Repeticiones | Cinco en las pruebas principales y en el descenso a los 9 s, tres en las demás a los 9 s y en el reposo, diez vueltas en la memoria. Se da la mediana y, entre paréntesis, el mínimo y el máximo |

La pantalla del equipo se apagó durante parte de las mediciones. Sin ella, Chrome usa un temporizador irregular de unos 56 fps, también en una página vacía. Por eso las dos versiones se midieron alternadas en cada prueba y cada resultado anota el ritmo del momento, en `beat`. El primer descenso y el paso con prisa se tomaron a 60. Las llegadas a los 9 s a Preguntas y Contacto se repitieron con la pantalla ya encendida, con 6 y 12 pasadas, y esas son las de las tablas. El primer salto a Proyectos en el teléfono, con 6 pasadas a los 3 s y 5 a los 9.

En esa repetición también se buscaron tres pausas de medio segundo que habían salido una sola vez cada una, las tres en la versión nueva y sin ninguna tarea detrás. No volvieron a aparecer en 18 pasadas.

### Carga

| Primera visita | Escritorio | Teléfono, red lenta |
|---|---:|---:|
| FCP | 412 → 440 ms | 1348 → 1488 ms |
| LCP | 1976 → 2012 ms | 3432 → 3108 ms |
| · espera, descarga y dibujo | 0, 0 y 1965 → 0, 0 y 2001 ms | 144, 2993 y 146 → 149, 2755 y 55 ms |
| Bloqueo tras el FCP | 0 → 0 ms | 65 → 61 ms |
| Trabajo del hilo principal | 501 → 397 ms | 1347 → 2174 ms |
| Peso total | 533 → 511 KB | 619 → 597 KB |
| Fuentes | 95 → 70 KB | 95 → 70 KB |
| CSS | 28,5 → 29,6 KB | 28,5 → 29,6 KB |

| Lighthouse 12.8.2, cinco pasadas | Escritorio | Móvil |
|---|---:|---:|
| Nota | 99 → 99 | 61 (58–62) → 77 (75–79) |
| FCP | 286 → 286 ms | 1206 → 1206 ms |
| LCP | 835 → 794 ms | 4656 → 4506 ms |
| TBT | 0 → 0 ms | 994 (926–1280) → 314 ms (274–378) |
| Speed Index | 972 → 880 ms | 2635 → 2463 ms |

El TBT de Lighthouse cuenta desde el FCP hasta que la página queda libre, con la CPU simulada. El bloqueo propio cuenta lo que pasa de 50 ms en cada tarea desde el FCP hasta varios segundos después de cargar, con la CPU frenada de verdad. No miden lo mismo.

En desarrollo la página carga 907 KB de JavaScript y en producción 182. La diferencia son las herramientas de Next.js y React para desarrollar, y el código sin comprimir. No llega a producción.

### Sesión larga

Diez vueltas completas: hero, cerebro, proyectos, preguntas, escribir, enviar, otro mensaje, pie, transiciones, cambio de tamaño, giro y pestaña oculta.

| Dato | Vuelta 1 | Vuelta 10 |
|---|---:|---:|
| Objetos de JavaScript | 5,46 → 4,91 MB | 6,29 → 5,74 MB |
| ArrayBuffer | 14,1 → 9,4 MB | 14,1 → 9,4 MB |
| Memoria gráfica estimada | 52 → 57 MB | 52 → 57 MB |
| Proceso gráfico, según Windows | 485 → 490 MB | 484 → 479 MB |
| Contextos de WebGL | 4 → 4 | 4 → 4 |
| Workers, observadores y temporizadores | 1, 11 y 0 → 1, 11 y 0 | 1, 11 y 0 → 1, 11 y 0 |
| Eventos | 387 → 388 | 387 → 388 |
| Nodos | 931 → 981 | 967 → 1017 |

No se acumula nada de la aplicación. Los cuatro nodos por vuelta son del historial de deshacer de Chrome. Los objetos crecen menos en cada vuelta, unos 0,05 MB en las últimas, en las dos versiones. Al terminar, el desplazamiento va igual que al principio.

El proceso gráfico ocupa más en la portada recién cargada, 270 MB frente a 150, porque el ensayo adelanta lo que antes se reservaba al bajar. Al recorrer la página las dos versiones se igualan.

## G. Validación visual

`scripts/perf/visual/` captura cada sección en instantes fijos, con el mismo reloj y el mismo azar, y compara las dos versiones píxel a píxel. SSIM es el parecido estructural: 1 es idéntico. Las diferencias se miden en niveles de 0 a 255.

| Conjunto | Pares | Idénticos | Hasta 6 niveles | Algún píxel con más | Otro instante o redondeo |
|---|---:|---:|---:|---:|---:|
| Escritorio, portátil y teléfono, en español | 305 | 147 | 121 | 18 | 19 |
| Escritorio y teléfono, en inglés | 130 | 80 | 36 | 9 | 5 |
| Otros tamaños, de 320 a 1920 px de ancho | 55 | 6 | 47 | 1 | 1 |
| Movimiento reducido, escritorio y teléfono | 10 | 0 | 10 | 0 | 0 |
| Sin JavaScript, escritorio, los dos idiomas | 12 | 9 | 2 | 0 | 1 |

El conjunto en inglés cubre el hero, el muro, las preguntas, el contacto y el pie en escritorio, y lo mismo sin las preguntas en el teléfono.

- **Las tres primeras columnas no se distinguen a la vista.** Su SSIM es de 0,9998 o más. Los píxeles con más de 6 niveles son puntos sueltos en el borde de una figura, y parte de la luz del hero: el 1,3 % de la imagen como mucho, con 10 niveles de diferencia máxima.
- **Otro instante.** Son la llegada de la primera figura y del sobre, la fusión entre secciones hacia Inicio y Preguntas y, sin JavaScript, las opciones del menú al entrar. Ahí el fotograma capturado no es el mismo, así que se comprobó de otras dos formas:
  - La versión anterior se comparó **consigo misma** en esos estados. En escritorio, la fusión varía lo mismo que frente a la nueva: SSIM de 0,55 y 0,56 hacia Inicio, y de 0,78 y 0,81 hacia Preguntas. Es el margen de la captura. En el teléfono, la figura va además un fotograma o dos por delante o por detrás. Se revisó a ojo.
  - La llegada de la figura se grabó fotograma a fotograma. Es la misma secuencia, unos 5 fotogramas antes, porque el worker ya la tiene hecha. Al terminar, las dos imágenes coinciden.
- **Un redondeo de Chrome.** El primer panel del muro sale a veces un píxel más ancho en teléfonos, en tableta apaisada y a 1366 px. Ocurre también en la versión anterior frente a sí misma, con las mismas cifras.
- **Lo que no se ha tocado.** La geometría y las 13 807 muestras del cerebro, sus granos, la resolución de cada lienzo, las figuras, el sobre, las letras del pie, las capturas y el póster son los de antes. Una prueba comprueba que los cuerpos que construye el worker son iguales número a número.

Dos tandas de capturas se descartaron. Se hicieron con varios navegadores a la vez y salían animaciones a medio formar, en cualquiera de las dos versiones. Los estados dudosos de escritorio y teléfono, y todos los otros tamaños, se repitieron con un solo navegador, y esas son las cifras de la tabla.

Un cambio no pasó esta revisión y se retiró: la capa propia del disco del botón. Está en la tabla de descartados.

### Funcionamiento

Comprobado con Chrome sobre la compilación de producción, sin errores de consola:

| Qué | Dónde | Resultado |
|---|---|---|
| Muro: desplazamiento en los dos sentidos, teclado, puntos, panel lateral y arrastre | Español e inglés | Bien |
| Preguntas: las siete, seis seguidas sin esperar, teclado y `/#faq-cost` | Español e inglés | Bien |
| Contacto: vacío, correo incompleto, fallo, reintento, envío simulado y otro mensaje | Español e inglés | Bien |
| Pie, artículos en ciclo, regreso al muro y Atrás | Español e inglés | Bien |
| Teléfono: menú, Escape, varias respuestas abiertas y giro | Español e inglés | Bien |
| Bajar con prisa y abrir la portada en un proyecto concreto: sin huecos y con su captura | Español | Bien |
| Sin WebGL, movimiento reducido y pérdida del contexto | Español | Bien |
| Pestaña oculta: no dibuja, y sigue al volver | Español | Bien |
| Cambio de tamaño y de densidad: lienzos en la rejilla de la pantalla | Español | Bien |
| Ensayo: no pide nada a la red | Español | Bien |

`npm run lint`, el chequeo de tipos, la compilación y las 115 pruebas pasan. Hay 14 pruebas nuevas: 13 en `tests/effort.test.mjs` y una en `tests/passage.test.mjs`. Ninguna de las que había se ha relajado.

## H. Limitaciones y riesgos

**Lo que separa la nota móvil de 90**

- **El LCP simulado, 4,5 s.** Lighthouse calcula lo que tardarían el póster, de 208 KB, y el JavaScript en una red de 1,6 Mbps. Con ese peso no se baja de 2,5 s. Haría falta un póster más ligero, que pierde detalle: ver el apartado I.
- **El TBT, 314 ms.** Queda la tarea sin autor del cierre de la página anterior y dos de unos 110 y 125 ms con la CPU simulada: la maquetación inicial y el arranque de React.

**Lo que no se ha podido comprobar**

- **Teléfonos y tabletas reales.** Todo lo móvil es una simulación en Chrome de escritorio: medidas, densidad, dedo y CPU cuatro veces más lenta, pero con la gráfica de un portátil. La compilación de programas, que explica la nota de Lighthouse y el primer descenso, depende de cada gráfica y de cada sistema.
- **Firefox y Safari.** No están instalados en el equipo. Los cambios usan solo funciones que ambos admiten, y donde alguna falta queda el camino anterior.
- **Pantallas de más de 60 Hz a la vista.** El ritmo del cerebro se comprobó con Chrome sin límite de fotogramas y con pruebas automáticas a 90, 120, 144 y 240 Hz.
- **El servidor definitivo.** `next start` responde por HTTP/1.1. El navegador no puede ordenar así el póster antes que el JavaScript. Con HTTP/2 o HTTP/3, que es lo habitual al publicar, sí.
- **INP.** Necesita visitas reales. Se mide lo que tarda en verse la respuesta a cada pulsación.
- **Memoria exacta de la gráfica.** La cifra por escena es una cuenta de lo que la página pide a WebGL. La del proceso gráfico, que da Windows, incluye las capas de Chrome.

**Al cambiar la página**

- El ensayo prepara las piezas que existen hoy. Si una sección nueva estrena sombras, máscaras o degradados, hay que añadirla a `PIECES`, en `rehearsal/rehearse.ts`. Si no, solo se pierde la ventaja: no se rompe nada.
- La regla de los degradados depende de cómo pinta Chrome hoy. Si cambia, los pasos añadidos sobran pero no molestan.
- Las fuentes de entrada cubren los signos que se usan. Uno nuevo descarga el segundo archivo hasta que se vuelva a ejecutar `scripts/fonts/split.py`. Una prueba avisa.

## I. Siguientes pasos

1. **Medir en teléfonos reales** antes de seguir ajustando la carga móvil. Con dos bastaría: uno de gama media y uno de hace unos años.
2. **Decidir el póster de 768 px** para pantallas de densidad 2 o menos. Ahorra 65 KB, unos 0,3 s con red lenta, y pierde entre 0,3 y 0,9 dB en el grano. No se ha aplicado porque toca la nitidez: espera aprobación.
3. **Publicar con HTTP/2 o HTTP/3** y repetir Lighthouse sobre esa dirección.
4. **Recoger LCP, INP y CLS de visitas reales** cuando el sitio esté publicado, con el servicio que se elija.
