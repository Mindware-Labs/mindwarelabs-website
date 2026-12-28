import { inks } from "../../../brain/shaders/inks";

/* Segunda pasada: el grano, impreso. En sombra es mayor y más oscuro, y en las
   caras iluminadas se afina y deja ver el papel. Va después de `optics` y lo
   recibe `dot`. */
export const press = `
flat out vec4 ink;
/* La elipse: dirección en la que se estrecha y sus dos radios, en muestras. */
flat out vec4 shape;
/* El plano de su superficie: pendiente, altura y margen. */
flat out vec4 plane;
/* Su sitio en la figura y cuánto se ha apartado de él. */
flat out vec4 home;
${inks}
/* La sombra más honda: el morado de la página. */
const vec3 INK_NIGHT = vec3(0.322, 0.145, 0.400);

vec3 inkOf(float tone) {
  vec3 tint = mix(INK_NIGHT, INK_DEEP, smoothstep(0.0, 0.14, tone));
  tint = mix(tint, INK_MID, smoothstep(0.2, 0.5, tone));
  tint = mix(tint, INK_SOFT, smoothstep(0.5, 0.8, tone));
  return mix(tint, INK_PALE, smoothstep(0.84, 1.0, tone));
}

/* \`from\` es su sitio en la figura y \`at\`, donde se dibuja. \`rested\` va de 0,
   en el aire, a 1, posado en su superficie. */
void press(vec2 from, vec2 at, float tone, float alpha, float size, float rested, float pulse) {
  plane = vec4(-normal.xy / max(facing, 0.12) / zoom, point.z, camera.w * (0.6 + 0.4 / max(facing, 0.2)));
  home = vec4(from, at - from);
  /* Un disco apoyado en la superficie se ve como una elipse: al inclinarse una
     cara, sus granos se estrechan lo mismo que el hueco entre ellos. */
  float major = camera.w * zoom * size * mix(0.52, 0.2, tone) * (1.0 + 0.4 * pulse) * view.z;
  float minor = major * mix(1.0, max(facing, 0.12), rested);
  /* Un grano menor que la rejilla conserva su tinta, no su tamaño: así no
     parpadea al moverse. */
  float wide = max(major, 0.6);
  float thin = max(minor, 0.9);
  wide = max(wide, thin);
  alpha *= (0.98 - 0.1 * tone) * (major * minor) / (wide * thin);
  /* De canto, los granos en sombra se cierran un poco más: la cara lateral
     pesa y la frontal respira. */
  alpha = min(1.0, alpha * (1.0 + 0.7 * (1.0 - tone) * (1.0 - facing) * rested));
  ink = vec4(mix(inkOf(tone), PULSE_FRONT, pulse * 0.85) * alpha, alpha);
  shape = vec4(length(normal.xy) > 1e-3 ? normalize(normal.xy) : vec2(1.0, 0.0), thin, wide);
  gl_PointSize = 2.0 * wide + 2.0;
  gl_Position = vec4(2.0 * at / view.xy - 1.0, 0.0, 1.0);
}
`;
