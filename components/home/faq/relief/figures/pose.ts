import { optics } from "./optics";

/* Un grano de una figura, colocado y visto desde la cámara. */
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
