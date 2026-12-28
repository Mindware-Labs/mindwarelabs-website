import { inks } from "../../../brain/shaders/inks";

/* La trama: puntos fijos a la pantalla, cada uno centrado en un píxel. Las
   figuras pasan por debajo, como la bocina de la pregunta, así que ninguna cara
   hace aguas. El tono decide cuánta tinta lleva cada punto. */
export const screen = `
uniform vec3 lens;
/* Esquina de la hoja en el lienzo, en muestras. */
uniform vec2 corner;
${inks}

vec3 inkOf(float tone) {
  vec3 tint = mix(INK_NIGHT, INK_DEEP, smoothstep(0.0, 0.16, tone));
  tint = mix(tint, INK_MID, smoothstep(0.16, 0.46, tone));
  tint = mix(tint, INK_SOFT, smoothstep(0.46, 0.8, tone));
  return mix(tint, INK_PALE, smoothstep(0.84, 1.0, tone));
}

/* Distancia al punto más próximo, en píxeles de la pantalla. */
float toDot(float pitch) {
  vec2 cell = floor((gl_FragCoord.xy + corner) / view.z * view.w);
  /* Bajo el puntero los puntos se abren. */
  vec2 away = (cell + 0.5) / view.w - lens.xy;
  float near = lens.z * pow(max(0.0, 1.0 - dot(away, away) / 4096.0), 2.0);
  cell -= away * view.w * 0.24 * near / (1.0 + 0.24 * near);
  vec2 spot = mod(cell, 2.0 * pitch);
  return min(length(min(spot, 2.0 * pitch - spot)), length(spot - pitch));
}

/* La tinta de ese píxel. En sombra la superficie se cierra. Con luz queda una
   aguada tenue y, sobre ella, la trama. Una pieza lisa solo lleva la aguada. */
vec4 print(float tone, float satin, float pulse, float spark) {
  float pitch = view.w < 1.5 ? 2.0 : view.w < 2.5 ? 3.0 : 4.0;
  float full = mix(0.98, mix(0.09, 0.14, satin), pow(bare(tone), mix(0.85, 1.25, satin)));
  float wash = mix(full * 0.46, full, max(satin, smoothstep(0.32, 0.78, full)));
  float rest = (full - wash) / (1.0 - wash);
  float radius = pitch * sqrt(2.0 * rest / 3.14159);
  /* Un punto subpíxel conserva el área de tinta que le corresponde. */
  float area = 3.14159 * radius * radius;
  float grain = min(area, smoothstep(-0.5, 0.5, radius - toDot(pitch)));
  /* Con menos muestras que píxeles, la trama se vería a saltos. */
  if (view.z < view.w) grain = rest;
  float alpha = wash + (1.0 - wash) * grain;
  /* Un reflejo es papel sobre claro y luz sobre oscuro. */
  alpha = mix(alpha * (1.0 - spark), alpha + (1.0 - alpha) * spark, uDark);
  return vec4(mix(inkOf(mix(tone, max(tone, spark), uDark)), PULSE_FRONT, pulse * 0.85), 1.0) * min(1.0, alpha + 0.5 * pulse);
}
`;
