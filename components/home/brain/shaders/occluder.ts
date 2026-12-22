import { surface } from "./surface";

/* Primera pasada: solo profundidad. Un disco inclinado por muestra cierra la
   superficie y oculta lo que queda detrás desde cualquier ángulo. */
const RADIUS = 0.0106;

export const occluderVertex = `
  uniform float uHeight;
  varying vec3 vNormalView;
  varying float vDepth;
  ${surface}

  const float RADIUS = ${RADIUS};

  void main() {
    ivec2 texel = texelOf(gl_VertexID);
    vec3 normal = texelFetch(uNormal, texel, 0).xyz;
    vNormalView = normalize(normalMatrix * normal);
    if (vNormalView.z < 0.02) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 1.0;
      return;
    }
    /* Algo hundido, para que el grano de su propia superficie quede delante. */
    vec4 view = modelViewMatrix * vec4(texelFetch(uPosition, texel, 0).xyz - normal * 0.0135, 1.0);
    vDepth = view.z;
    gl_PointSize = uHeight * projectionMatrix[1][1] * RADIUS / -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

export const occluderFragment = `
  uniform highp mat4 projectionMatrix;
  varying vec3 vNormalView;
  varying float vDepth;

  void main() {
    vec2 p = vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y) * 2.0 - 1.0;
    float slope = -dot(p, vNormalView.xy) / max(vNormalView.z, 0.22);
    if (dot(p, p) + slope * slope > 1.0) discard;
    float z = vDepth + slope * ${RADIUS};
    gl_FragDepth = 0.5 - 0.5 * (projectionMatrix[2][2] * z + projectionMatrix[3][2]) / z;
    gl_FragColor = vec4(0.0);
  }
`;
