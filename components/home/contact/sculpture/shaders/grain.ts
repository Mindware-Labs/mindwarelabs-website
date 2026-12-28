import { bend } from "../../../faq/relief/figures/bend";
import { studio } from "../../../faq/relief/figures/light";
import { carve } from "../../../faq/relief/figures/optics";
import { press } from "../../../faq/relief/figures/press";
import { rise } from "../../../faq/relief/figures/rise";
import { thread } from "./thread";

export const grainNames = ["map", "lens"] as const;

/* Primera pasada: qué queda delante. Los granos en el aire no tapan nada. */
export const depthVertex = `${thread}
${carve}
void main() {
  if (part.z > 0.0 && phase >= 1.0) { hide(); return; }
  weave();
  if ((part.z > 0.0 && phase > 0.0) || facing < 0.03 || size < 0.5 || seen < 0.02 || landed < 0.92) hide();
  else carve(size * 0.72);
}`;

/* Segunda pasada: el grano, con la luz de estudio de las figuras. */
export const grainVertex = `${thread}
${press}
${rise}
${studio}
${bend}
void main() {
  if (part.z > 0.0 && phase >= 1.0) { hide(); return; }
  weave();
  /* Los dos brazos reciben la luz de lo alto: ninguno queda en sombra. Al
     formarse la marca, la lámpara vuelve a su sitio. */
  float paper = part.z > 0.0 ? 1.0 - turned : 0.0;
  lamp = normalize(mix(vec3(0.0, 0.8, 0.6), lamp, turned + paper));
  fade = mix(vec2(0.0), fade, turned + paper);
  vec2 from = project(point);
  float rested = landed;
  float alpha = seen * mix(1.0, smoothstep(0.0, 0.12, facing), smoothstep(0.3, 1.0, rested));
  if (part.z > 0.0) alpha *= 1.0 - settled(from.y, phase);
  if (alpha < 0.01 || size < 0.02 || (rested > 0.9 && buried(from))) { hide(); return; }
  float tone = contrast(shine(from));
  /* En el aire lleva una tinta media. Al posarse recibe la luz. */
  tone = mix(0.42, tone, smoothstep(0.3, 1.0, rested));
  tone *= mix(0.86, 1.0, turned);
  /* Junto al botón los granos se juntan y llevan su tinta. */
  float solid = skin.w * (1.0 - turned - paper);
  tone *= 1.0 - paper * skin.w;
  /* En las cintas de una hilera, cada punto se lee por separado. */
  float ribbon = (1.0 - turned - paper) * (1.0 - smoothstep(180.0, 250.0, part.y));
  tone = mix(tone, bare(0.32), ribbon);
  size *= 1.0 - 0.15 * ribbon;
  tone = mix(tone, bare(0.16), solid);
  size *= 1.0 + 0.7 * solid;
  /* El brazo de la persona gana tinta cuando dice su nombre. */
  float faint = (1.0 - body.w) * (1.0 - turned - paper) * smoothstep(-0.4, 0.6, part.x);
  tone = mix(tone, mix(0.24 + 0.76 * tone, 0.76 * tone, uDark), faint);
  /* Los que llegan de arriba nacen poco a poco. */
  alpha *= mix(smoothstep(view.y, view.y - 56.0, from.y), 1.0, smoothstep(0.8, 1.0, rested));
  vec2 at = from;
  size *= bend(at);
  press(from, at, tone, alpha * (1.0 - 0.06 * faint), size, clamp(rested, 0.0, 1.0), pulse);
}`;
