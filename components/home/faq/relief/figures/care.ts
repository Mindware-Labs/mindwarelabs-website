import { ramp } from "../shapes";
import { arc, cut, disc, gear, moved, plate, type Point, scaled, shield } from "./outline";
import type { Scene } from "./scene";

const TURN = 2 * Math.PI;

/* Dos mitades se unen en un escudo y se cierra el candado. */
export const privacy: Scene = {
  pose: { yaw: -0.36, pitch: 0.16 },
  build: (make) => {
    /* Un marco y un fondo abombado, cortados los dos por el centro. */
    const outline = shield(98, 116);
    const frame = make.slab([outline, cut(scaled(outline, 0.85))], 12, 3.4);
    const field = make.slab([scaled(outline, 0.87)], 5, 20);
    const sides = ([-1, 1] as const).map((side) => [field, frame].map((whole) => make.half(whole, side)));
    const body = make.slab([plate(40, 32, 5)], 9, 3, { satin: true, ink: 0.18 });
    const loop = make.tube([[-12, -4], ...arc(0, 6, 12, TURN / 2, 0, 20), [12, -4]], 3, 0.3);
    const eye = make.ball(4.4, 0.7);
    const slot = make.tube([[0, 0], [0, -9]], 2, 0.7);
    return (pen, t) => {
      const apart = 15 * (1 - ramp(0.35, 1.3, t));
      sides.forEach(([deep, edge], index) => {
        pen.put(deep, { x: (index * 2 - 1) * apart, y: 2, z: -2 });
        pen.put(edge, { x: (index * 2 - 1) * apart, y: 2 });
      });
      const shut = ramp(1.5, 2, t);
      const born = ramp(0.8, 1.3, t);
      pen.put(loop, { y: 13 + 8 * (1 - shut), z: 5, alpha: born });
      pen.put(body, { y: -9, z: 10, alpha: born });
      pen.put(eye, { y: -6, z: 9.5, alpha: born });
      pen.put(slot, { y: -7, z: 10, alpha: born });
    };
  },
};

const wave = (from: number, to: number): Point[] => Array.from({ length: 41 }, (_, i) => {
  const x = from + (to - from) * i / 40;
  return [x, 15 * Math.sin((x - from) / (to - from) * TURN)] as const;
});

/* Se cierra un corte en la señal y una marca de verificación sustituye a la
   cruz. */
export const errors: Scene = {
  pose: { yaw: -0.34, pitch: 0.2 },
  build: (make) => {
    const rim = make.slab([disc(43), cut(disc(35.5))], 12, 3.6);
    const badge = make.slab([disc(36.5)], 4, 0, { etched: [disc(32)] });
    const strokes = [1, -1].map((side) => make.tube([[-13, 13 * side], [13, -13 * side]], 3.6, 0.55));
    const check = make.tube([[-18, 0], [-5, -13], [19, 14]], 3.8, 0.55);
    const signals = [make.tube(wave(-108, -44), 2.1, 0.3), make.tube(wave(44, 108), 2.1, 0.3)];
    return (pen, t) => {
      const joined = ramp(0.7, 1.4, t);
      const trip = (t - 1.35) / 1.2;
      pen.put(badge, { z: -5.4 });
      pen.put(rim);
      strokes.forEach((stroke) => pen.put(stroke, { z: -1.4, alpha: ramp(1.35, 0.95, t) }));
      pen.put(check, { z: -1.4, shown: ramp(1.3, 1.95, t) });
      /* Las dos puntas se habían soltado: caen fuera de sitio y vuelven. */
      signals.forEach((signal, index) => {
        const side = index * 2 - 1;
        pen.put(signal, {
          x: side * 13 * (1 - joined), y: side * -9 * (1 - joined), z: -6, roll: 0.16 * (1 - joined),
          pulse: index ? trip * 2.4 - 1.4 : trip * 2.4,
        });
      });
    };
  },
};

/* Los seis alojamientos de la rueda grande quedan entre el cubo y la pista. */
const sockets = Array.from({ length: 6 }, (_, i) => {
  const angle = TURN * i / 6;
  return cut(moved(arc(0, 0, 4.2, 0, TURN, 40).slice(1), 25 * Math.cos(angle), 25 * Math.sin(angle)));
});
const DRIVER = { teeth: 14, bore: 11, root: 38, tip: 47, x: -36, y: 6 };
const DRIVEN = { teeth: 9, bore: 7, root: 23.5, tip: 32, x: 35, y: -11.5 };
/* El giro que coloca un diente de la segunda en un hueco de la primera. */
const contact = Math.atan2(DRIVEN.y - DRIVER.y, DRIVEN.x - DRIVER.x);
const MESH = contact + TURN / 2 - (0.5 - contact * DRIVER.teeth / TURN) * TURN / DRIVEN.teeth;

/* Dos engranajes giran a la vez, cada uno a su paso, hasta quedar en reposo. */
export const support: Scene = {
  pose: { yaw: -0.42, pitch: 0.22 },
  build: (make) => {
    const wheels = [DRIVER, DRIVEN].map(({ teeth, bore, root, tip, x, y }, index) => ({
      x, y,
      wheel: make.slab([gear(teeth, root, tip), cut(disc(bore + 5)), ...(index ? [] : sockets)], 14, 1.6, {
        satin: false, etched: [disc(root - 3.5)],
      }),
      /* El cubo, alzado sobre la rueda. */
      hub: make.slab([disc(bore + 5.5), cut(disc(bore))], 19, 1.4),
      turn: index ? -DRIVER.teeth / DRIVEN.teeth : 1,
      from: index ? MESH : 0,
    }));
    return (pen, t) => {
      /* Frena poco a poco y se detiene con los dientes encajados. */
      const left = (1 - Math.min(1, t / 3.2)) ** 2.2 * 2.1;
      for (const { wheel, hub, x, y, turn, from } of wheels) {
        pen.put(wheel, { x, y, roll: from + left * turn });
        pen.put(hub, { x, y, z: 2.6, roll: from + left * turn });
      }
    };
  },
};
