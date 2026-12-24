/* La figura se forma de abajo arriba. Primero llegan sus granos y, detrás de
   ellos, la superficie los releva. */
export const rise = `
/* Altura dentro de la figura, de 0 a 1. */
float heightOf(float up) {
  return clamp((up - camera.y) / (128.0 * camera.z) + 0.5, 0.0, 1.0);
}

/* Cuánta superficie hay ya a esa altura. */
float settled(float up, float phase) {
  float from = 0.36 + 0.42 * heightOf(up);
  return phase >= 1.0 ? 1.0 : smoothstep(from, from + 0.22, phase);
}
`;
