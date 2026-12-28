/* Los tonos de la página, uno por tema. Los comparten el cerebro, el relieve de
   las preguntas, la escultura de Contacto y el nombre del pie.

   Sobre claro se dibuja con tinta: la sombra es oscura y el papel hace de luz.
   Sobre oscuro se dibuja con luz: la sombra se pierde en el fondo y la cresta
   brilla. `uDark` lo escribe `programOf` cada vez que se usa un programa. */
export const inks = `
  uniform float uDark;
  #define INK_NIGHT mix(vec3(0.322, 0.145, 0.400), vec3(0.310, 0.190, 0.420), uDark)
  #define INK_DEEP mix(vec3(0.420, 0.190, 0.500), vec3(0.420, 0.270, 0.540), uDark)
  #define INK_MID mix(vec3(0.530, 0.272, 0.612), vec3(0.590, 0.400, 0.720), uDark)
  #define INK_SOFT mix(vec3(0.678, 0.455, 0.765), vec3(0.780, 0.610, 0.890), uDark)
  #define INK_PALE mix(vec3(0.757, 0.565, 0.835), vec3(0.950, 0.880, 1.000), uDark)
  #define PULSE_FRONT mix(vec3(0.60, 0.16, 0.86), vec3(0.80, 0.46, 1.00), uDark)

  /* Cuánto fondo deja ver un tono: la luz sobre claro, la sombra sobre oscuro. */
  float bare(float tone) { return mix(tone, 1.0 - tone, uDark); }
`;
