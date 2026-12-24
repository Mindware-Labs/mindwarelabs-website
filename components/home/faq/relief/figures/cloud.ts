/* Una nube de granos sobre la superficie de un cuerpo, ocho números por grano:
   posición, tinta propia, normal y tamaño respecto a los demás. */
export const STRIDE = 8;
export type Cloud = Float32Array<ArrayBuffer>;

export class Dust {
  private list = new Float32Array(STRIDE * 512);
  private size = 0;

  add(x: number, y: number, z: number, nx: number, ny: number, nz: number, ink = 0, weight = 1) {
    if (this.size === this.list.length) {
      const more = new Float32Array(this.size * 2);
      more.set(this.list);
      this.list = more;
    }
    const { list } = this;
    const long = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    list[this.size++] = x;
    list[this.size++] = y;
    list[this.size++] = z;
    list[this.size++] = ink;
    list[this.size++] = nx / long;
    list[this.size++] = ny / long;
    list[this.size++] = nz / long;
    list[this.size++] = weight;
  }

  get cloud(): Cloud {
    return this.list.slice(0, this.size);
  }
}

/* Los granos que quedan a un lado del eje vertical. */
export function half(cloud: Cloud, side: -1 | 1): Cloud {
  const kept = new Float32Array(cloud.length);
  let size = 0;
  for (let at = 0; at < cloud.length; at += STRIDE) {
    if ((cloud[at] < 0 ? -1 : 1) !== side) continue;
    kept.set(cloud.subarray(at, at + STRIDE), size);
    size += STRIDE;
  }
  return kept.slice(0, size);
}
