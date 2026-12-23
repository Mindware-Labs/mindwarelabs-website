import { type Draw, turn } from "./drawing";
import { ramp } from "./shapes";

/* La interfaz se construye en el navegador y se completa en el teléfono. */
export const projects: Draw = (p, t) => {
  p.frame(-24, 3, 106, 76, 6);
  for (let y = 26; y < 40; y += 2.5) p.line([-74, y], [26, y], 0.88, -1, 0.23);
  p.line([-77, 23], [29, 23]);
  for (let x = -68; x < -48; x += 8) p.dot(x, 32, 2.1);
  const code = ramp(0.45, 1.25, t);
  const spread = 12 * (1 - code);
  for (const side of [-1, 1]) {
    const x = -24 + side * (12 + spread);
    p.path([[x, 6], [x + side * 12, -6], [x, -18]], 1.65, 2, code);
  }
  p.line([-29, -22], [-19, 10], 1.5, 2, code);
  const y = -8 - 18 * (1 - ramp(0.5, 1.25, t));
  p.frame(58, y, 38, 73, 6, 7);
  p.line([52, y + 30], [64, y + 30], 1.35, 8);
  for (let row = -11; row >= -17; row -= 3) p.line([46, y + row], [70, y + row], 1, 7, 0.45);
  p.line([51, y - 30], [65, y - 30], 1.35, 8);
  for (let i = 0; i < 6; i++) {
    const x = 48 + i % 3 * 10, row = y + 12 - Math.floor(i / 3) * 11;
    const a = ramp(1 + 0.09 * i, 1.45 + 0.09 * i, t);
    p.oval(x, row, 2.6, 2.6, 1.1, 8, a);
    p.dot(x, row, 1.3, 8, a);
  }
};

/* Intercambio de datos entre un sistema y un módulo externo. */
export const existing: Draw = (p, t) => {
  for (let y = -26; y <= 28; y += 18) {
    p.oval(-58, y, 26, -9, 1.25, 0, 1, y === 28 ? 1 : 0.5);
    if (y === 28) break;
    for (let i = 1; i < 8; i++) {
      const a = i * turn / 16;
      p.line([-58 + 26 * Math.cos(a), y - 9 * Math.sin(a)], [-58 + 26 * Math.cos(a), y + 18 - 9 * Math.sin(a)], 0.85, 0, 0.28);
    }
    for (const x of [-84, -32]) p.line([x, y], [x, y + 18], 1.3);
    p.dot(-43, y + 1, 1.9);
  }
  p.path([[58, 37], [87, 21], [87, -15], [58, -33], [29, -15], [29, 21], [58, 37]], 1.35);
  p.path([[29, 21], [58, 4], [87, 21]], 1.25);
  p.line([58, 4], [58, -33], 1.35);
  for (let j = 1; j < 9; j++) {
    const y = 4 - j * 4;
    p.line([58, y], [87, y + 17], 0.85, 0, 0.48);
  }
  for (const side of [-1, 1]) {
    const tip = 25 * side - 2;
    p.path([[tip - side * 8, side * 6], [tip, side * 7], [tip - side, side * 15]], 1.15, 0, ramp(0.7, 1.15, t));
    for (let i = 0; i <= 27; i++) {
      const u = i / 27;
      const y = side * (7 + 10 * Math.sin(Math.PI * u));
      const pulse = ramp(0.15, 0, Math.abs(u - (t - 0.84) * 0.72));
      p.dot(-2 + side * (u - 0.5) * 50, y, 1 + 1.8 * pulse, 0, ramp(0.32, 0.8, t));
    }
  }
};

/* La combinación de requisitos ajusta la estimación. Sin cifras ni moneda. */
export const cost: Draw = (p, t) => {
  for (let i = 0; i < 3; i++) {
    const y = 24 - i * 24;
    const u = ramp(0.6 + 0.28 * i, 1.55 + 0.28 * i, t);
    const x = -41 + [23, -21, 11][i] * (2 * u - 1);
    p.line([-80, y], [x - 8, y]);
    p.line([x + 8, y], [-2, y]);
    p.oval(x, y, 6.5, 6.5, 1.45, 1);
    p.dot(x, y, 2.1, 1, 0.8);
  }
  for (let i = 0; i < 5; i++) {
    const drop = 1 - ramp(0.5 + 0.25 * i, 1.2 + 0.25 * i, t);
    const y = -22 + 12 * i + 18 * drop;
    const a = 1 - drop;
    p.oval(49, y, 30, -10, 1.2, 0, a, i === 4 ? 1 : 0.5);
    for (let j = 0; j <= 24; j++) {
      const angle = j * turn / 48;
      const x = 49 + 30 * Math.cos(angle);
      const top = y - 10 * Math.sin(angle);
      p.line([x, top - 1], [x, top - 10], 0.8, 0, 0.55 * a);
    }
    if (!i) p.oval(49, y - 10, 30, -10, 1.2, 0, a, 0.5);
    if (i === 4) p.oval(49, y, 21, 6, 0.9, 0, a);
  }
};
