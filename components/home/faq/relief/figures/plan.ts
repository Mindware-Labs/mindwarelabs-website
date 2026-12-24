import { ramp } from "../shapes";
import { cut, disc } from "./outline";
import type { Scene } from "./scene";

const TURN = 2 * Math.PI;

/* Tres controles se ajustan y la estimación toma cuerpo. Sin cifras ni moneda. */
export const cost: Scene = {
  pose: { yaw: -0.17, pitch: 0.34 },
  build: (make) => {
    const track = make.tube([[-45, 0], [45, 0]], 1.9, 0.18);
    const knob = make.slab([disc(8.8)], 5, 2.3, { satin: true, ink: 0.16, etched: [disc(5.2)] });
    /* La última lleva el canto alzado y la cara hundida. */
    const coin = make.drum([disc(33)], 10, 1.2, { satin: true });
    const top = make.drum([disc(33), cut(disc(27.5))], 10, 1.2);
    const face = make.drum([disc(28.5)], 3, 0, { etched: [disc(22), disc(18.5)] });
    return (pen, t) => {
      for (let i = 0; i < 3; i++) {
        const y = 33 - i * 31;
        const moved = ramp(0.55 + 0.22 * i, 1.6 + 0.22 * i, t);
        const x = -56 + [27, -20, 9][i] * (2 * moved - 1);
        pen.put(track, { x: -56, y, z: -3 });
        pen.put(track, { x: -56, y, z: -2.6, ink: 0.55, shown: (x + 101) / 90 });
        pen.put(knob, { x, y, z: 4 });
      }
      for (let i = 0; i < 5; i++) {
        const landed = ramp(0.45 + 0.2 * i, 1.15 + 0.2 * i, t);
        const coinAt = { x: 52 + [0, 3, -1.5, 1.5, -1][i], y: -46 + 13 * i + 26 * (1 - landed), alpha: landed };
        if (i === 4) pen.put(face, { ...coinAt, y: coinAt.y + 5.2 });
        pen.put(i === 4 ? top : coin, coinAt);
      }
    };
  },
};

/* Las agujas avanzan y se cumplen las etapas de un cronograma sin fechas. */
export const time: Scene = {
  pose: { yaw: -0.34, pitch: 0.2 },
  build: (make) => {
    const rim = make.slab([disc(48), cut(disc(40.5))], 12, 3.6);
    const face = make.slab([disc(41.5)], 4, 0);
    const [quarter, mark] = [[29.5, 36.5, 1.5], [33, 36.5, 1.1]].map(([from, to, r]) => make.tube([[0, from], [0, to]], r, 0.5));
    const long = make.tube([[0, -4], [0, 30]], 1.5, 0.6);
    const short = make.tube([[0, -3], [0, 19]], 2.2, 0.6);
    const hub = make.ball(3.8, 0.28);
    const stem = make.tube([[0, 38], [0, -38]], 1.2);
    const stage = make.ball(6.4);
    const label = make.tube([[0, 0], [38, 0]], 2);
    return (pen, t) => {
      const clock = { x: -46, y: 2 };
      const passed = ramp(0.5, 2.5, t);
      pen.put(face, { ...clock, z: -5.6 });
      pen.put(rim, clock);
      for (let i = 0; i < 12; i++) pen.put(i % 3 ? mark : quarter, { ...clock, z: -5, roll: TURN * i / 12 });
      pen.put(short, { ...clock, z: -2.8, roll: TURN * (0.404 - 0.25 * passed) });
      pen.put(long, { ...clock, z: -0.6, roll: -TURN * (0.15 + passed) });
      pen.put(hub, { ...clock, z: -0.8 });

      pen.put(stem, { x: 36, z: -3 });
      pen.put(stem, { x: 36, z: -2.6, ink: 0.6, shown: passed });
      for (let i = 0; i < 3; i++) {
        const done = ramp(0.75 + 0.62 * i, 1.2 + 0.62 * i, t);
        const y = 34 - 34 * i;
        pen.put(stage, { x: 36, y, z: 1.5, ink: 0.55 * done, size: 0.8 + 0.2 * done });
        pen.put(label, { x: 52, y, ink: 0.42 * done, size: [1, 0.72, 0.88][i] });
      }
    };
  },
};
