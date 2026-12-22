import { formation } from "./formation";
import { surface } from "./surface";

/* Primera pasada: solo profundidad. Un disco inclinado por muestra cierra la
   superficie y oculta lo que queda detrás desde cualquier ángulo. */
const RADIUS = 0.0106;

export const occluderVertex = `
  uniform float uHeight;
  varying vec3 vNormalView;
  varying float vDepth;
  varying float vRadius;
  ${surface}
  ${formation}

  const float RADIUS = ${RADIUS};

  void main() {
    ivec2 texel = texelOf(gl_VertexID);
    vec3 normal = texelFetch(uNormal, texel, 0).xyz;
    vNormalView = normalize(normalMatrix * normal);
    vec3 point = texelFetch(uPosition, texel, 0).xyz;
    /* La superficie se cierra poco a poco, cuando su grano ya se ha posado. */
    vRadius = RADIUS * smoothstep(0.55, 1.0, landing(point, 1.0));
    if (vNormalView.z < 0.02 || vRadius <= 0.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 1.0;
      return;
    }
    /* Algo hundido, para que el grano de su propia superficie quede delante. */
    vec4 view = modelViewMatrix * vec4(point - normal * 0.0135, 1.0);
    vDepth = view.z;
    gl_PointSize = uHeight * projectionMatrix[1][1] * vRadius / -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

export const occluderFragment = `
  uniform highp mat4 projectionMatrix;
  varying vec3 vNormalView;
  varying float vDepth;
  varying float vRadius;

  void main() {
    vec2 p = vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y) * 2.0 - 1.0;
    float slope = -dot(p, vNormalView.xy) / max(vNormalView.z, 0.22);
    if (dot(p, p) + slope * slope > 1.0) discard;
    float z = vDepth + slope * vRadius;
    gl_FragDepth = 0.5 - 0.5 * (projectionMatrix[2][2] * z + projectionMatrix[3][2]) / z;
    gl_FragColor = vec4(0.0);
  }
`;
