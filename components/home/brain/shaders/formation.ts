/* Entrada: el grano llega en corriente y se posa en su sitio. uForm va de 0
   a 1 y en 1 no altera nada. El orden cruza la pieza desde la luz. */
export const formation = `
  uniform float uForm;

  /* Avance de 0 a 1 de un punto. lag retrasa a cada grano dentro de su zona. */
  float landing(vec3 point, float lag) {
    vec3 seen = mat3(modelViewMatrix) * point;
    float order = clamp(0.5 + 0.62 * seen.x - 0.42 * seen.y, 0.0, 1.0);
    return clamp((uForm - 0.26 * order - 0.20 * lag) / 0.54, 0.0, 1.0);
  }

  /* Los vecinos viajan juntos, en láminas, con un poco de dispersión propia.
     Todo se anula a la vez que away, así que no hay salto al llegar. */
  vec3 adrift(vec3 point, vec3 random, float away) {
    float turn = away * (1.15 + 0.35 * random.x);
    float c = cos(turn);
    float s = sin(turn);
    vec3 turned = vec3(c * point.x + s * point.z, point.y, c * point.z - s * point.x);
    vec3 current = sin(point.yzx * 5.2 + vec3(0.4, 2.1, 4.0) + uForm * 1.6);
    return turned * (1.0 + 0.16 * away)
      + away * (current * vec3(0.17, 0.20, 0.17) + (random - 0.5) * vec3(0.26, 0.26, 0.40));
  }
`;
