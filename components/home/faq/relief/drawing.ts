import type { View } from "./camera";
import { ramp } from "./shapes";

export const turn = 2 * Math.PI;
export type Point = readonly [x: number, y: number];
export type Draw = (pen: Drawing, seconds: number) => void;

/* Unidades de dibujo, con el origen en el centro de la escena y el eje Y hacia
   arriba. Se proyectan sobre el hueco real, también cuando cambia el texto. */
export class Drawing {
  /* Posición y diámetro, seguidos de los cuatro canales de luz del relieve. */
  readonly data = new Float32Array(4096 * 8);
  count = 0;
  private readonly view: View;
  private scale = 1;
  private center = 0;
  private phase = 0;
  private sin = 0;
  private cos = 1;
  private focusX = 0;
  private focusY = 0;
  protected energy = 0;
  private shine = 0;

  constructor(view: View) {
    this.view = view;
  }

  touch(x: number, y: number) {
    this.focusX = x;
    this.focusY = y;
    this.energy = 1;
  }

  begin(room: number, seconds: number, opacity: number) {
    const { height, half } = this.view;
    this.count = 0;
    this.scale = Math.min(half * 0.009, room * 0.00455, height * 0.0036);
    this.center = room * 0.664;
    this.phase = opacity;
    const yaw = 0.26 + 0.38 * (1 - ramp(0, 1.5, seconds));
    this.sin = Math.sin(yaw);
    this.cos = Math.cos(yaw);
    this.shine = -130 + 260 * ramp(0.6, 2.8, seconds);
  }

  /* Los puntos salen del relieve en grupos y vuelven a él al cambiar de tema.
     La semilla depende del índice, sin ruido entre fotogramas. */
  dot(x: number, y: number, weight = 1, z = 0, alpha = 1) {
    const i = this.count;
    const seed = (i * 73 % 191) / 191;
    const rise = ramp(seed * 0.34, 0.72 + seed * 0.28, this.phase);
    const loose = 1 - rise;
    const depth = z * this.cos - x * this.sin;
    const scale = this.scale * 600 / (600 - depth);
    const left = x * this.cos + z * this.sin;
    const up = y - depth * 0.13;
    const beam = ramp(14, 0, Math.abs(this.shine - left + 0.3 * y));
    const at = i * 8;
    const size = Math.max(1.18, Math.min(3.2, 0.82 + scale * 0.98));
    const a = this.data;
    a[at] = this.view.center + (left + loose * (seed - 0.5) * 90) * scale;
    a[at + 1] = this.center + (up - loose * (up + 56 + (i % 29))) * scale;
    a[at + 2] = 0;
    a[at + 3] = size * weight * (0.94 + seed * 0.12 + beam * 0.32);
    a[at + 4] = Math.max(0, Math.min(1, 0.32 + y * 0.004 - 0.009 * depth + 0.2 * (seed - 0.5)));
    a[at + 5] = alpha * rise;
    a[at + 6] = beam;
    a[at + 7] = 1;
    if (this.energy) {
      const dx = this.focusX - a[at], dy = this.focusY - a[at + 1];
      const pull = this.energy * ramp(3600, 0, dx * dx + dy * dy);
      a[at] += dx * pull * 0.15;
      a[at + 1] += dy * pull * 0.15;
      a[at + 3] *= 1 + 0.45 * pull;
      a[at + 6] = Math.max(beam, pull);
    }
    this.count++;
  }

  line([x, y]: Point, [u, v]: Point, weight = 1, z = 0, alpha = 1) {
    const n = Math.ceil(Math.hypot(u - x, v - y) / 2.05);
    for (let i = 0; i < n; i++) {
      this.dot(x + (u - x) * i / n, y + (v - y) * i / n, weight, z, alpha);
    }
  }

  path(points: readonly Point[], weight = 1, z = 0, alpha = 1) {
    for (let i = 1; i < points.length; i++) this.line(points[i - 1], points[i], weight, z, alpha);
  }

  oval(x: number, y: number, rx: number, ry: number, weight = 1, z = 0, alpha = 1, arc = 1) {
    const n = Math.ceil(turn * arc * Math.sqrt((rx * rx + ry * ry) / 2) / 2.05);
    for (let i = 0; i < n; i++) {
      const angle = i * turn * arc / n;
      this.dot(x + rx * Math.cos(angle), y + ry * Math.sin(angle), weight, z, alpha);
    }
  }

  /* Contorno de esquinas redondeadas con canto de varios planos de partículas. */
  frame(x: number, y: number, w: number, h: number, r: number, front = 0) {
    const dx = w / 2 - r, dy = h / 2 - r;
    for (let z = -8; z <= 0; z += 4) {
      const ink = z === 0 ? 1 : 0.42;
      for (const side of [-1, 1]) {
        const top = y + side * h / 2, edge = x + side * w / 2;
        this.line([x - dx, top], [x + dx, top], 1.2, front + z, ink);
        this.line([edge, y - dy], [edge, y + dy], 1.2, front + z, ink);
        for (const corner of [-1, 1]) {
          for (let a = 1 / r; a < turn / 4; a += 2 / r) {
            this.dot(x + side * (dx + Math.cos(a) * r), y + corner * (dy + Math.sin(a) * r), 1.2, front + z, ink);
          }
        }
      }
    }
  }
}
