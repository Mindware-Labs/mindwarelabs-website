import { type Draw, type Point, turn } from "./drawing";
import { ramp } from "./shapes";

/* Los hitos se iluminan en orden y las agujas avanzan con cada entrega. */
export const time: Draw = (p, t) => {
  const progress = ramp(0.6, 2.55, t);
  const remaining = (1 - progress) * 1.55;
  const minute = 0.25 - 8 / 60 + remaining;
  const hour = 0.25 - (10 + 8 / 60 - remaining) / 12;
  for (let z = -9; z <= 0; z += 3) p.oval(-47, 1, 36, 36, 1.15, z, z ? 0.42 : 1);
  for (let i = 0; i < 12; i++) {
    const a = i * turn / 12;
    p.dot(-47 + 29 * Math.cos(a), 1 + 29 * Math.sin(a), i % 3 ? 1.1 : 1.7);
  }
  for (const [angle, length] of [[hour * turn, 17], [minute * turn, 23]]) {
    p.line([-47, 1], [-47 + length * Math.cos(angle), 1 + length * Math.sin(angle)], 1.45);
  }
  p.dot(-47, 1, 2.6);
  for (let i = 0; i < 4; i++) {
    const x = 5 + i * 25, y = -30 + i * 20;
    const lit = ramp(i - 0.6, i, progress * 3);
    if (i) p.path([[x - 20, y - 20], [x, y - 20], [x, y - 5]], 1.12, 0, 0.4 + 0.6 * lit);
    p.oval(x, y, 5, 5, 1.15);
    p.dot(x, y, 2.1, 0, lit);
  }
};

/* Un escudo convexo se cierra alrededor del candado. */
export const privacy: Draw = (p, t) => {
  const latch = ramp(0.95, 1.68, t);
  for (const side of [-1, 1]) {
    const spread = side * 16 * (1 - ramp(0.48, 1.2, t));
    for (let row = 0; row < 5; row++) {
      const scale = 1 - row * 0.045;
      for (let i = 0; i < 72; i++) {
        const u = i / 72;
        const a = (u - 0.52) / 0.48 * Math.PI / 2;
        const x = u < 0.29 ? 42 * u / 0.29 : u < 0.52 ? 42 : 42 * Math.cos(a) ** 1.65;
        const y = u < 0.29 ? 32 + 15 * (1 - u / 0.29) ** 1.6 : u < 0.52 ? 32 * (0.52 - u) / 0.23 : -49 * Math.sin(a);
        p.dot(spread + side * scale * x, scale * y, row ? 0.93 : 1.4, 6 - x * 0.32 - row, row ? 0.42 : 1);
      }
    }
  }
  const lift = (1 - latch) * 9;
  p.oval(0, 10 + lift, 10, 12, 1.5, 8, 1, 0.5);
  for (const side of [-10, 10]) p.line([side, 4 + lift], [side, 10 + lift], 1.5, 8);
  p.frame(0, -7, 32, 24, 4, 8);
  p.dot(0, -5, 3.1, 10);
  p.line([0, -6], [0, -12], 1.65, 10);
};

/* Una interrupción en la señal se repara y el control indica el resultado. */
export const errors: Draw = (p, t) => {
  const fixed = ramp(1.05, 1.85, t);
  for (const side of [-1, 1]) {
    const split = side * 7 * (1 - fixed);
    for (let z = -8; z <= 0; z += 4) p.oval(0, split, side * 39, side * 39, 1.25, z, z ? 0.45 : 1, 0.5);
    p.path([[side * 94, 0], [side * 78, 0], [side * 72, 10], [side * 65, -10], [side * 59, 0], [side * 48, 0]], 1.1, 0, 0.75);
    p.line([-13, side * 13], [13, -side * 13], 1.7, 2, 1 - fixed);
  }
  const tick = ramp(1.42, 2.08, t);
  const a = Math.min(1, tick * 3), b = Math.max(0, (tick * 3 - 1) / 2);
  p.line([-20, 0], [-20 + 14 * a, -14 * a], 1.9, 3);
  p.line([-6, -14], [-6 + 26 * b, -14 + 29 * b], 1.9, 3);
};

/* Dos ruedas de igual paso, velocidades inversas y dientes alternos. */
export const support: Draw = (p, t) => {
  const spin = turn * ramp(0.5, 3.85, t) / 3;
  for (const side of [-1, 1]) {
    const x = 38 * side, y = 6 * side;
    const rotation = Math.atan2(6, 38) + side * spin + (side === 1 ? turn / 24 : 0);
    const outline: Point[] = [];
    for (let i = 0; i < 12; i++) {
      for (const [step, r] of [[-0.31, 33], [-0.18, 43], [0.18, 43], [0.31, 33]]) {
        const angle = rotation + turn * (i + step) / 12;
        outline.push([x + r * Math.cos(angle), y + r * Math.sin(angle)]);
      }
    }
    outline.push(outline[0]);
    for (let z = -10; z <= 0; z += 5) {
      p.path(outline, 1.28, z, z ? 0.45 : 1);
      p.oval(x, y, 14, 14, 1.3, z, z ? 0.45 : 1);
    }
    for (let r = 18; r <= 30; r += 3) p.oval(x, y, r, r, 0.92, 0, 0.47);
  }
};
