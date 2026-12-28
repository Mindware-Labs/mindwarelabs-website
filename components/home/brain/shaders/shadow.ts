import { CAMERA, SHADOW } from "../scene/config";

/* Sombra de contacto: una elipse suave bajo la pieza, que levita. Un solo
   plano evita acumular capas casi transparentes, que en 8 bits agrisan. */
export const shadowVertex = `
  uniform mat4 projectionMatrix;
  /* Centro y escala. */
  uniform vec3 place;
  out vec2 vUv;

  void main() {
    vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
    vec2 at = place.xy + vUv * vec2(${SHADOW.width / 2}, ${SHADOW.height / 2}) * place.z;
    gl_Position = projectionMatrix * vec4(at, -${CAMERA.distance}, 1.0);
  }
`;

export const shadowFragment = `
  /* Sobre oscuro la sombra se vuelve un resplandor tenue. */
  uniform float uDark;
  uniform float uStrength;
  in vec2 vUv;
  out vec4 color;

  void main() {
    float distanceSq = dot(vUv, vUv);
    float penumbra = exp(-distanceSq * 3.6);
    float contact = exp(-dot(vUv * vUv, vec2(8.0, 13.0)));
    float falloff = mix(penumbra, contact, 0.54) * (1.0 - smoothstep(0.64, 1.0, distanceSq));
    /* Tramado mínimo contra las bandas del degradado. */
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    color = vec4(mix(vec3(0.283, 0.125, 0.45), vec3(0.48, 0.25, 0.66), uDark), falloff * uStrength + grain / 255.0 * step(0.02, falloff));
  }
`;
