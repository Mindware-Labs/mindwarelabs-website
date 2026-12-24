/* Un punto del eje de una fibra y su grosor en él. */
export type Station = { x: number; y: number; z: number; radius: number };
/* Un grano sobre su superficie: sitio y normal. */
export type Spot = readonly [x: number, y: number, z: number, nx: number, ny: number, nz: number];
export type Ring = readonly Spot[];

/* Filas alternas a media separación, como en las figuras de las preguntas. */
const ROW = Math.sqrt(3) / 2;
/* Más fina que esto, la fibra es una sola hilera de granos. */
const THREAD = 0.55;
const TURN = 2 * Math.PI;

/* Pasa un anillo de granos por cada estación. Las estaciones vienen a la misma
   distancia unas de otras: ver `stationsOf`. */
export function ringsOf(stations: readonly Station[], gap: number): Ring[] {
  return stations.map(({ x, y, z, radius }, i) => {
    const before = stations[Math.max(0, i - 1)];
    const after = stations[Math.min(stations.length - 1, i + 1)];
    let [tx, ty, tz] = [after.x - before.x, after.y - before.y, after.z - before.z];
    const long = Math.hypot(tx, ty, tz) || 1;
    [tx, ty, tz] = [tx / long, ty / long, tz / long];
    if (radius < gap * THREAD) return [[x, y, z, 0, 0, 1]];
    /* Dos direcciones perpendiculares a la fibra. La primera, en el papel. */
    const flat = Math.hypot(tx, ty) || 1;
    const [ax, ay] = [ty / flat, -tx / flat];
    const [bx, by, bz] = [ay * tz, -ax * tz, ax * ty - ay * tx];
    /* Donde la fibra se cierra, la superficie mira hacia la punta. */
    const slope = (after.radius - before.radius) / long;
    const count = Math.max(3, Math.round(TURN * radius / (gap * 0.94)));
    return Array.from({ length: count }, (_, j) => {
      const angle = TURN * (j + (i % 2) / 2) / count;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const [nx, ny, nz] = [ax * cos + bx * sin, ay * cos + by * sin, bz * sin];
      const [ox, oy, oz] = [nx - tx * slope, ny - ty * slope, nz - tz * slope];
      const size = Math.hypot(ox, oy, oz);
      return [x + nx * radius, y + ny * radius, z + nz * radius, ox / size, oy / size, oz / size] as const;
    });
  });
}

/* Recorre un eje, de 0 a `end`, y deja una estación cada `gap`. Cuenta también
   lo que cambia el grosor: así una punta redonda no queda chata. */
export function stationsOf(axis: (at: number) => Station, end: number, gap: number): Station[] {
  const step = gap * ROW;
  const stations = [axis(0)];
  let walked = 0;
  let last = stations[0];
  /* Pasos cortos: el eje se curva y su medida no es la de su recorrido. */
  const fine = step / 12;
  for (let at = fine; at <= end; at += fine) {
    const here = axis(at);
    walked += Math.hypot(here.x - last.x, here.y - last.y, here.z - last.z, here.radius - last.radius);
    last = here;
    if (walked < step) continue;
    walked -= step;
    stations.push(here);
  }
  return stations;
}
