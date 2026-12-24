import { carve, optics } from "./optics";

/* Lo común a las dos pasadas de una figura: cada grano, colocado y visto desde
   la cámara. */
export const poseNames = ["view", "camera", "turn", "spot", "look", "last"] as const;

export const pose = `
layout(location = 0) in vec4 place;
layout(location = 1) in vec4 side;
uniform mat3 turn;
uniform vec4 spot;
uniform vec4 look;
uniform float last;
${optics}
float path;

void strike() {
  point = spot.xyz + turn * (place.xyz * spot.w);
  normal = turn * side.xyz;
  behold();
  path = float(gl_VertexID) / last;
}
`;

/* Los granos del contorno son menores para no asomar por fuera de la silueta. */
export const mapVertex = `${pose}
${carve}
void main() {
  strike();
  if (facing < 0.03 || look.x < 0.5 || path > look.z) hide();
  else carve(spot.w * (side.w < 0.9 ? 0.52 : 0.72));
}`;
