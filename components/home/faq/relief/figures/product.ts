import { ramp } from "../shapes";
import { cut, disc, moved, plate, type Point } from "./outline";
import type { Scene } from "./scene";

/* El código se escribe en una ventana web y el teléfono se completa delante. */
export const projects: Scene = {
  pose: { yaw: -0.44, pitch: 0.2 },
  build: (make) => {
    /* El marco sobresale y el contenido queda hundido, como en una ventana. */
    const frame = make.slab([plate(132, 92, 8), cut(moved(plate(124.4, 72.6, 5), 0, -6))], 8, 1.2);
    const page = make.slab([plate(127, 75, 6)], 3, 0);
    const light = make.ball(2.9, 0.4);
    const address = make.slab([plate(62, 5.6, 2.7)], 1.2, 0.7, { satin: true, ink: 0.12 });
    const bracket = make.tube([[7, 15], [-9, 0], [7, -15]], 2.9, 0.5);
    const slash = make.tube([[-7, -21], [7, 21]], 2.9, 0.5);
    const phone = make.slab([plate(44, 84, 8), cut(plate(37.6, 77.6, 5.2))], 8, 1);
    const screen = make.slab([plate(40, 80, 6.4)], 3, 0);
    const tile = make.slab([plate(9, 9, 2.6)], 3, 1, { satin: true, ink: 0.32 });
    const text = make.tube([[-14, 0], [14, 0]], 1.15, 0.45);
    return (pen, t) => {
      pen.put(page, { x: -20, y: -2.2, z: -4.8 });
      pen.put(frame, { x: -20, y: 4 });
      for (let i = 0; i < 3; i++) pen.put(light, { x: -77 + 9 * i, y: 42.4, z: 0.8 });
      pen.put(address, { x: -13, y: 42.4, z: 0.9 });
      const code = ramp(0.5, 1.5, t);
      pen.put(bracket, { x: -53, y: -6, z: -1.8, shown: code });
      pen.put(slash, { x: -30, y: -6, z: -1.8, shown: ramp(0.7, 1.5, t) });
      pen.put(bracket, { x: -7, y: -6, z: -1.8, roll: Math.PI, shown: code });

      const rise = 1 - ramp(0.2, 1.3, t);
      const front = { x: 62, y: -10 - 22 * rise, z: 26 };
      pen.put(screen, { ...front, z: 22.4 });
      pen.put(phone, front);
      pen.put(text, { ...front, y: front.y + 34, z: 23.2, size: 0.42, ink: 0.55 });
      for (let i = 0; i < 6; i++) {
        const born = ramp(1 + 0.1 * i, 1.4 + 0.1 * i, t);
        pen.put(tile, { x: front.x - 12 + 12 * (i % 3), y: front.y + 17 - 14 * Math.floor(i / 3), z: 25, alpha: born, size: 0.6 + 0.4 * born });
      }
      for (let i = 0; i < 3; i++) {
        pen.put(text, { ...front, x: front.x - (i === 2 ? 4.4 : 0), y: front.y - 13 - 7.5 * i, z: 23.2, ink: 0.36, size: i === 2 ? 0.68 : 1, shown: ramp(1.5 + 0.12 * i, 2.1 + 0.12 * i, t) });
      }
    };
  },
};

/* Termina dentro de la punta de la flecha, sin asomar por ella. */
const bow = (side: number): Point[] => Array.from({ length: 25 }, (_, i) => {
  const u = i / 24 * 0.97;
  return [side * (u - 0.5) * 50, side * (13 + 13 * Math.sin(Math.PI * u))] as const;
});

/* Dos sistemas se responden: una base de datos y un módulo externo. */
export const existing: Scene = {
  pose: { yaw: -0.2, pitch: 0.34 },
  build: (make) => {
    const disk = make.drum([disc(30)], 23, 1.6);
    const lamp = make.ball(2.1, 0.58);
    const cube = make.slab([plate(50, 50, 4)], 50, 2.4, { etched: [plate(40, 40, 3)] });
    const ways = [-1, 1].map((side) => make.tube(bow(side), 1.7, 0.35));
    const tip = make.tube([[-8, 6.5], [0, 0], [-8, -6.5]], 1.7, 0.35);
    return (pen, t) => {
      for (let i = 0; i < 3; i++) {
        const lift = 9 * (1 - ramp(0.2 + 0.14 * i, 1.1 + 0.14 * i, t)) * i;
        pen.put(disk, { x: -66, y: -42 + 28 * i + lift });
        for (const dx of [-4, 4]) {
          pen.put(lamp, { x: -60 + dx, y: -31 + 28 * i + lift, z: Math.sqrt(30 ** 2 - (6 + dx) ** 2) });
        }
      }
      /* De tres cuartos, con el centro del cubo sobre su sitio. */
      const yaw = -0.5 - 0.5 * (1 - ramp(0.2, 1.8, t));
      pen.put(cube, { x: 68 + 25 * Math.sin(yaw), y: 0, z: 25 * Math.cos(yaw), yaw });
      for (const [index, side] of [-1, 1].entries()) {
        const from = 0.75 + 0.35 * (1 - index);
        const shown = ramp(from, from + 0.75, t);
        const trip = (t - from - 0.75) / 0.85;
        pen.put(ways[index], { x: 1, z: 14, shown, pulse: trip });
        pen.put(tip, { x: 1 + side * 26, y: side * 13, z: 14, roll: side > 0 ? -0.72 : Math.PI - 0.72, alpha: ramp(from + 0.55, from + 0.85, t) });
      }
    };
  },
};
