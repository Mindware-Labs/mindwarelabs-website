import { CAMERA, LIGHT, POSE, SHADOW, TILT } from "./config";
import type { StageMotion } from "./motion";

/* Matrices de la escena, por columnas, como las pide WebGL. Sin dependencias:
   son una cámara fija y una pieza que gira. */

const smooth = (value: number, from: number, to: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/* Perspectiva de un lienzo cuadrado. */
export const PROJECTION: readonly number[] = (() => {
  const { fov, near, far } = CAMERA;
  const zoom = 1 / Math.tan(fov * Math.PI / 360);
  return [zoom, 0, 0, 0, 0, zoom, 0, 0, 0, 0, -(far + near) / (far - near), -1, 0, 0, -2 * far * near / (far - near), 0];
})();

/* Giro XYZ, en radianes. */
function turnOf(x: number, y: number, z: number) {
  const [sx, cx, sy, cy, sz, cz] = [Math.sin(x), Math.cos(x), Math.sin(y), Math.cos(y), Math.sin(z), Math.cos(z)];
  return [
    cy * cz, cx * sz + sx * cz * sy, sx * sz - cx * cz * sy,
    -cy * sz, cx * cz - sx * sz * sy, sx * cz + cx * sz * sy,
    sy, -sx * cy, cx * cy,
  ];
}

type Moment = Pick<StageMotion, "time" | "formation" | "tiltX" | "tiltY">;

export function poseOf({ time, formation, tiltX: { value: x }, tiltY: { value: y } }: Moment) {
  const turn = turnOf(
    POSE.pitch + y * TILT.pitch,
    POSE.yaw + x * TILT.yaw + Math.sin(time * 0.28) * TILT.sway,
    POSE.roll + x * TILT.roll,
  );
  const lift = Math.sin(time * 0.7) * 0.012 - y * 0.018;
  /* La luz acompaña al puntero y hace correr el brillo por los giros. */
  const light = [LIGHT.x + x * LIGHT.follow.x, LIGHT.y + y * LIGHT.follow.y, LIGHT.z];
  const far = Math.hypot(...light);
  return {
    /* Giro de las normales. */
    turn,
    /* Del modelo a la cámara, que está quieta frente al origen. */
    view: [
      ...turn.slice(0, 3), 0, ...turn.slice(3, 6), 0, ...turn.slice(6), 0,
      POSE.x + x * 0.022, POSE.y + lift, -CAMERA.distance, 1,
    ],
    light: light.map((value) => value / far),
    /* Centro, tamaño y fuerza. Al subir la pieza, la sombra se abre y se aclara. */
    shadow: {
      place: [POSE.x + x * 0.03, SHADOW.y, 1 + lift * 3],
      strength: SHADOW.strength * (1 - lift * 9) * smooth(formation, 0.3, 1),
    },
  };
}

/* Del modelo a coordenadas de recorte, para buscar el punto bajo el puntero. */
export function clipOf(view: readonly number[]) {
  return view.map((_, i) => {
    const [row, column] = [i % 4, i - i % 4];
    return [0, 1, 2, 3].reduce((sum, k) => sum + PROJECTION[k * 4 + row] * view[column + k], 0);
  });
}
