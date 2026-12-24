import { bend } from "./bend";
import { flight } from "./flight";
import { studio } from "./light";
import { pose } from "./pose";
import { press } from "./press";
import { rise } from "./rise";

export const dustNames = ["map", "ground", "flight", "lens"] as const;

/* Los granos de una figura, entre el paisaje y su sitio. */
export const dustVertex = `${pose}
${press}
${studio}
${rise}
${flight}
${bend}
void main() {
  strike();
  vec2 from = project(point);
  float alpha = look.x * smoothstep(0.0, 0.12, facing) * smoothstep(path - 0.05, path, look.z * 1.05);
  if (alpha < 0.01 || buried(from)) { hide(); return; }
  float tone = contrast(shine(from)) * (1.0 - place.w) * (1.0 - look.y);
  vec2 at = from;
  float risen;
  alpha *= fly(at, risen) * (1.0 - settled(at.y, flight.x));
  /* En el aire lleva la tinta del paisaje. Al posarse recibe la luz. */
  tone = mix(0.45, tone, smoothstep(0.35, 1.0, risen));
  float grown = bend(at);
  at.y = min(at.y, flight.y - 0.01);
  alpha *= 1.0 - smoothstep(flight.y - 12.0, flight.y, at.y);
  if (alpha < 0.01) { hide(); return; }
  float pulse = look.w < 0.0 || look.w > 1.0 ? 0.0 : smoothstep(0.09, 0.0, abs(path - look.w));
  press(from, at, tone, alpha, spot.w * side.w * grown, risen, pulse);
}`;
