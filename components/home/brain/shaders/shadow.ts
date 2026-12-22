/* Sombra de contacto: una elipse suave bajo la pieza, que levita. Un solo
   plano evita acumular capas casi transparentes, que en 8 bits agrisan. */
export const shadowVertex = `
  varying vec2 vUv;

  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const shadowFragment = `
  uniform float uStrength;
  varying vec2 vUv;

  void main() {
    float distanceSq = dot(vUv, vUv);
    float penumbra = exp(-distanceSq * 3.6);
    float contact = exp(-dot(vUv * vUv, vec2(8.0, 13.0)));
    float falloff = mix(penumbra, contact, 0.54) * (1.0 - smoothstep(0.64, 1.0, distanceSq));
    /* Tramado mínimo contra las bandas del degradado. */
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(0.283, 0.125, 0.45, falloff * uStrength + grain / 255.0 * step(0.02, falloff));
  }
`;
