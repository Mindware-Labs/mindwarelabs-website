/* Geometría del cerebro del hero.

   La nube conserva los 8.625 centros del modelo histórico, que forman una
   lámina plegada (la corteza). De ella se deriva todo lo demás, una sola vez
   y de forma determinista:

   - Relieve: normal por componentes principales de los vecinos, orientada
     hacia fuera, y exposición (cresta frente a surco). Con eso el shader
     ilumina la forma en lugar de pintar puntos planos.
   - Tejido: polvo fino repartido en el plano tangente de cada centro.
   - Trazas: recorridos largos sobre la superficie visible, de la frente a la
     nuca, rematados en un punto y un anillo como las pistas del símbolo.

   Los puntos salen ordenados de atrás hacia delante según la pose de reposo,
   para que la mezcla alfa respete la profundidad sin escribir en el z-buffer. */

const NEIGHBOR_RADIUS = 0.075;
const DUST_PER_NODE = 5;
const DUST_RADIUS = 0.04;
const DUST_LIFT = 0.003;
const TRACE_COUNT = 30;
const TRACE_MIN_HOPS = 11;
const TRACE_SUBDIVISIONS = 6;
const TRACE_LIFT = 0.007;

/* Tipos de partícula, en `aData.w`. */
const KIND = { dust: 0, node: 1, origin: 2, terminal: 3 } as const;

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Vector propio de menor varianza de una covarianza simétrica: iteración de
   potencias sobre (traza·I − C), cuyo vector dominante es el que se busca. */
function leastVarianceAxis(c: Float64Array, guess: Float64Array, out: Float64Array) {
  const trace = c[0] + c[3] + c[5];
  let x = guess[0];
  let y = guess[1];
  let z = guess[2];
  for (let step = 0; step < 14; step++) {
    const nx = (trace - c[0]) * x - c[1] * y - c[2] * z;
    const ny = -c[1] * x + (trace - c[3]) * y - c[4] * z;
    const nz = -c[2] * x - c[4] * y + (trace - c[5]) * z;
    const length = Math.hypot(nx, ny, nz) || 1;
    x = nx / length;
    y = ny / length;
    z = nz / length;
  }
  out[0] = x;
  out[1] = y;
  out[2] = z;
}

/**
 * @param raw     Centros del modelo, tres float32 por punto.
 * @param toward  Dirección hacia la cámara en el espacio del modelo, en reposo.
 */
export function buildBrainGeometry(raw: ArrayBuffer, toward: [number, number, number]) {
  const source = new Float32Array(raw);
  const count = source.length / 3;
  const random = createRandom(0x4d574c);

  /* ── Centrado ───────────────────────────────────────────────────────── */
  const centroid = [0, 0, 0];
  for (let i = 0; i < source.length; i++) centroid[i % 3] += source[i] / count;
  const positions = new Float32Array(source.length);
  const extent = [0, 0, 0];
  for (let i = 0; i < source.length; i++) {
    positions[i] = source[i] - centroid[i % 3];
    extent[i % 3] = Math.max(extent[i % 3], Math.abs(positions[i]));
  }

  /* ── Rejilla espacial ───────────────────────────────────────────────── */
  const cellOf = (value: number) => Math.floor(value / NEIGHBOR_RADIUS) + 32;
  const keyOf = (x: number, y: number, z: number) => x + y * 64 + z * 4096;
  const grid = new Map<number, number[]>();
  for (let i = 0; i < count; i++) {
    const key = keyOf(cellOf(positions[i * 3]), cellOf(positions[i * 3 + 1]), cellOf(positions[i * 3 + 2]));
    const bucket = grid.get(key);
    if (bucket) bucket.push(i);
    else grid.set(key, [i]);
  }
  const forNeighbors = (i: number, visit: (j: number, distanceSq: number) => void) => {
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    const z = positions[i * 3 + 2];
    const cx = cellOf(x);
    const cy = cellOf(y);
    const cz = cellOf(z);
    const limit = NEIGHBOR_RADIUS * NEIGHBOR_RADIUS;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const bucket = grid.get(keyOf(cx + dx, cy + dy, cz + dz));
          if (!bucket) continue;
          for (const j of bucket) {
            if (j === i) continue;
            const ax = positions[j * 3] - x;
            const ay = positions[j * 3 + 1] - y;
            const az = positions[j * 3 + 2] - z;
            const distanceSq = ax * ax + ay * ay + az * az;
            if (distanceSq < limit) visit(j, distanceSq);
          }
        }
      }
    }
  };

  /* ── Relieve: normal y exposición ───────────────────────────────────── */
  const normals = new Float32Array(count * 3);
  const exposure = new Float32Array(count);
  const covariance = new Float64Array(6);
  const radial = new Float64Array(3);
  const axis = new Float64Array(3);
  const local: number[] = [];

  for (let i = 0; i < count; i++) {
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    const z = positions[i * 3 + 2];
    local.length = 0;
    let mx = 0;
    let my = 0;
    let mz = 0;

    forNeighbors(i, (j) => {
      const ax = positions[j * 3] - x;
      const ay = positions[j * 3 + 1] - y;
      const az = positions[j * 3 + 2] - z;
      local.push(ax, ay, az);
      mx += ax;
      my += ay;
      mz += az;
    });

    /* Radial sobre el elipsoide envolvente: orienta la normal hacia fuera. */
    radial[0] = x / (extent[0] * extent[0]);
    radial[1] = y / (extent[1] * extent[1]);
    radial[2] = z / (extent[2] * extent[2]);
    const radialLength = Math.hypot(radial[0], radial[1], radial[2]) || 1;
    radial[0] /= radialLength;
    radial[1] /= radialLength;
    radial[2] /= radialLength;

    const neighbors = local.length / 3;
    if (neighbors < 4) {
      normals.set(radial, i * 3);
      exposure[i] = 0.5;
      continue;
    }
    mx /= neighbors;
    my /= neighbors;
    mz /= neighbors;
    covariance.fill(0);
    for (let k = 0; k < local.length; k += 3) {
      const ax = local[k] - mx;
      const ay = local[k + 1] - my;
      const az = local[k + 2] - mz;
      covariance[0] += ax * ax;
      covariance[1] += ax * ay;
      covariance[2] += ax * az;
      covariance[3] += ay * ay;
      covariance[4] += ay * az;
      covariance[5] += az * az;
    }
    leastVarianceAxis(covariance, radial, axis);
    const sign = axis[0] * radial[0] + axis[1] * radial[1] + axis[2] * radial[2] < 0 ? -1 : 1;
    const nx = axis[0] * sign + radial[0] * 0.3;
    const ny = axis[1] * sign + radial[1] * 0.3;
    const nz = axis[2] * sign + radial[2] * 0.3;
    const length = Math.hypot(nx, ny, nz) || 1;
    normals[i * 3] = nx / length;
    normals[i * 3 + 1] = ny / length;
    normals[i * 3 + 2] = nz / length;

    /* En una cresta los vecinos quedan por debajo del punto; en un surco, por
       encima. La altura sobre la media de los vecinos, medida hacia fuera,
       separa las dos cosas. */
    const height = -(mx * radial[0] + my * radial[1] + mz * radial[2]) / NEIGHBOR_RADIUS;
    exposure[i] = Math.min(1, Math.max(0, (height + 0.16) / 0.4));
  }

  /* ── Trazas sobre la superficie visible ─────────────────────────────── */
  const facing = (i: number) =>
    normals[i * 3] * toward[0] + normals[i * 3 + 1] * toward[1] + normals[i * 3 + 2] * toward[2];
  const claimed = new Uint8Array(count);
  const starts: number[] = [];
  const paths: number[][] = [];
  const candidates: number[] = [];
  for (let i = 0; i < count; i++) {
    if (exposure[i] > 0.5 && facing(i) > 0.15) candidates.push(i);
  }

  for (let attempt = 0; attempt < 4000 && paths.length < TRACE_COUNT; attempt++) {
    const start = candidates[Math.floor(random() * candidates.length)];
    if (claimed[start]) continue;
    const sx = positions[start * 3];
    const sy = positions[start * 3 + 1];
    const sz = positions[start * 3 + 2];
    /* Los orígenes se reparten: ninguno a menos de 0,12 de otro. */
    if (starts.some((other) => {
      const dx = positions[other * 3] - sx;
      const dy = positions[other * 3 + 1] - sy;
      const dz = positions[other * 3 + 2] - sz;
      return dx * dx + dy * dy + dz * dz < 0.12 * 0.12;
    })) continue;

    /* Rumbo inicial: hacia la nuca (−z), con algo de deriva. */
    let dx = (random() - 0.5) * 0.7;
    let dy = (random() - 0.5) * 0.7;
    let dz = -1;
    const hops = 14 + Math.floor(random() * 16);
    const path = [start];
    const visited = new Set<number>([start]);
    let current = start;

    for (let hop = 0; hop < hops; hop++) {
      /* El rumbo sigue la superficie: se le quita la componente normal. */
      const nx = normals[current * 3];
      const ny = normals[current * 3 + 1];
      const nz = normals[current * 3 + 2];
      const along = dx * nx + dy * ny + dz * nz;
      dx -= nx * along;
      dy -= ny * along;
      dz -= nz * along;
      const length = Math.hypot(dx, dy, dz) || 1;
      dx /= length;
      dy /= length;
      dz /= length;

      let best = -1;
      let bestScore = 0.6;
      let bx = 0;
      let by = 0;
      let bz = 0;
      const cx = positions[current * 3];
      const cy = positions[current * 3 + 1];
      const cz = positions[current * 3 + 2];
      forNeighbors(current, (j, distanceSq) => {
        if (distanceSq < 0.04 * 0.04 || claimed[j] || visited.has(j)) return;
        if (exposure[j] < 0.35 || facing(j) < -0.05) return;
        const distance = Math.sqrt(distanceSq);
        const ax = (positions[j * 3] - cx) / distance;
        const ay = (positions[j * 3 + 1] - cy) / distance;
        const az = (positions[j * 3 + 2] - cz) / distance;
        const score = ax * dx + ay * dy + az * dz + exposure[j] * 0.12;
        if (score > bestScore) {
          bestScore = score;
          best = j;
          bx = ax;
          by = ay;
          bz = az;
        }
      });
      if (best < 0) break;
      path.push(best);
      visited.add(best);
      current = best;
      dx = dx * 0.74 + bx * 0.26;
      dy = dy * 0.74 + by * 0.26;
      dz = dz * 0.74 + bz * 0.26;
    }

    if (path.length < TRACE_MIN_HOPS) continue;
    starts.push(start);
    paths.push(path);
    /* Cada traza reserva su pasillo para que no se pisen. */
    for (const node of path) {
      claimed[node] = 1;
      forNeighbors(node, (j, distanceSq) => {
        if (distanceSq < 0.028 * 0.028) claimed[j] = 1;
      });
    }
  }

  /* Catmull-Rom centrípeta simplificada: curva suave que pasa por los nodos. */
  const traceCount = paths.length;
  const traceCurves: Float32Array[] = [];
  const traceTravel: Float32Array[] = [];
  const traceLengths = new Float32Array(traceCount);
  const traceEnds = new Float32Array(traceCount * 3);
  const ribbonPosition: number[] = [];
  const ribbonPrevious: number[] = [];
  const ribbonNext: number[] = [];
  const ribbonNormal: number[] = [];
  const ribbonParam: number[] = [];
  const ribbonIndex: number[] = [];
  const terminals: { node: number; kind: number }[] = [];

  paths.forEach((path, trace) => {
    /* Puntos de control: los nodos del recorrido, suavizados dos veces para
       que la traza dibuje arcos amplios en lugar de seguir cada quiebro. */
    let control = new Float32Array(path.length * 3);
    let controlNormal = new Float32Array(path.length * 3);
    path.forEach((node, index) => {
      control.set(positions.subarray(node * 3, node * 3 + 3), index * 3);
      controlNormal.set(normals.subarray(node * 3, node * 3 + 3), index * 3);
    });
    for (let pass = 0; pass < 2; pass++) {
      const eased = control.slice();
      const easedNormal = controlNormal.slice();
      for (let k = 3; k < control.length - 3; k++) {
        eased[k] = control[k - 3] * 0.25 + control[k] * 0.5 + control[k + 3] * 0.25;
        easedNormal[k] = controlNormal[k - 3] * 0.25 + controlNormal[k] * 0.5 + controlNormal[k + 3] * 0.25;
      }
      control = eased;
      controlNormal = easedNormal;
    }
    const samples = (path.length - 1) * TRACE_SUBDIVISIONS + 1;
    const curve = new Float32Array(samples * 3);
    const curveNormals = new Float32Array(samples * 3);
    const at = (index: number) => Math.min(path.length - 1, Math.max(0, index));
    for (let s = 0; s < samples; s++) {
      const segment = Math.min(path.length - 2, Math.floor(s / TRACE_SUBDIVISIONS));
      const t = s / TRACE_SUBDIVISIONS - segment;
      const p0 = at(segment - 1);
      const p1 = at(segment);
      const p2 = at(segment + 1);
      const p3 = at(segment + 2);
      const t2 = t * t;
      const t3 = t2 * t;
      let nx = 0;
      let ny = 0;
      let nz = 0;
      for (let a = 0; a < 3; a++) {
        const n1 = controlNormal[p1 * 3 + a];
        const n2 = controlNormal[p2 * 3 + a];
        const blended = n1 + (n2 - n1) * t;
        if (a === 0) nx = blended;
        else if (a === 1) ny = blended;
        else nz = blended;
      }
      const normalLength = Math.hypot(nx, ny, nz) || 1;
      curveNormals[s * 3] = nx / normalLength;
      curveNormals[s * 3 + 1] = ny / normalLength;
      curveNormals[s * 3 + 2] = nz / normalLength;
      for (let a = 0; a < 3; a++) {
        const v0 = control[p0 * 3 + a];
        const v1 = control[p1 * 3 + a];
        const v2 = control[p2 * 3 + a];
        const v3 = control[p3 * 3 + a];
        const value = 0.5 * (2 * v1 + (v2 - v0) * t + (2 * v0 - 5 * v1 + 4 * v2 - v3) * t2 + (3 * v1 - v0 - 3 * v2 + v3) * t3);
        curve[s * 3 + a] = value + curveNormals[s * 3 + a] * TRACE_LIFT;
      }
    }

    const travelled = new Float32Array(samples);
    for (let s = 1; s < samples; s++) {
      travelled[s] = travelled[s - 1] + Math.hypot(
        curve[s * 3] - curve[s * 3 - 3],
        curve[s * 3 + 1] - curve[s * 3 - 2],
        curve[s * 3 + 2] - curve[s * 3 - 1],
      );
    }
    const length = travelled[samples - 1];
    traceCurves.push(curve);
    traceTravel.push(travelled);
    traceLengths[trace] = length;
    traceEnds.set(curve.subarray((samples - 1) * 3), trace * 3);

    const base = ribbonPosition.length / 3;
    for (let s = 0; s < samples; s++) {
      const previous = Math.max(0, s - 1) * 3;
      const next = Math.min(samples - 1, s + 1) * 3;
      for (const side of [-1, 1]) {
        ribbonPosition.push(curve[s * 3], curve[s * 3 + 1], curve[s * 3 + 2]);
        ribbonPrevious.push(curve[previous], curve[previous + 1], curve[previous + 2]);
        ribbonNext.push(curve[next], curve[next + 1], curve[next + 2]);
        ribbonNormal.push(curveNormals[s * 3], curveNormals[s * 3 + 1], curveNormals[s * 3 + 2]);
        ribbonParam.push(side, travelled[s] / length, trace, length);
      }
      if (s > 0) {
        const a = base + (s - 1) * 2;
        ribbonIndex.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    }

    terminals.push({ node: path[0], kind: KIND.origin }, { node: path[path.length - 1], kind: KIND.terminal });
  });

  /* ── Partículas: nodos, polvo y terminales ──────────────────────────── */
  const particlePosition: number[] = [];
  const particleNormal: number[] = [];
  const particleData: number[] = [];
  const terminalNodes = new Set(terminals.map((terminal) => terminal.node));

  for (let i = 0; i < count; i++) {
    if (terminalNodes.has(i)) continue;
    const scale = 0.74 + 0.7 * Math.pow(random(), 9);
    particlePosition.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
    particleNormal.push(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]);
    particleData.push(random(), scale, exposure[i], KIND.node);
  }

  for (const { node, kind } of terminals) {
    const lift = kind === KIND.terminal ? TRACE_LIFT : TRACE_LIFT * 0.5;
    particlePosition.push(
      positions[node * 3] + normals[node * 3] * lift,
      positions[node * 3 + 1] + normals[node * 3 + 1] * lift,
      positions[node * 3 + 2] + normals[node * 3 + 2] * lift,
    );
    particleNormal.push(normals[node * 3], normals[node * 3 + 1], normals[node * 3 + 2]);
    particleData.push(random(), kind === KIND.terminal ? 2.4 : 1.35, 1, kind);
  }

  /* Tejido: polvo repartido en el plano tangente de cada nodo. Rellena la
     lámina alrededor de los centros sin amontonarse sobre ellos. */
  for (let i = 0; i < count; i++) {
    const nx = normals[i * 3];
    const ny = normals[i * 3 + 1];
    const nz = normals[i * 3 + 2];
    /* Base del plano tangente a partir del eje menos alineado con la normal. */
    let tx = Math.abs(nx) < 0.6 ? 1 : 0;
    let ty = tx ? 0 : 1;
    let tz = 0;
    const along = tx * nx + ty * ny;
    tx -= nx * along;
    ty -= ny * along;
    tz -= nz * along;
    const length = Math.hypot(tx, ty, tz);
    tx /= length;
    ty /= length;
    tz /= length;
    const bx = ny * tz - nz * ty;
    const by = nz * tx - nx * tz;
    const bz = nx * ty - ny * tx;
    for (let k = 0; k < DUST_PER_NODE; k++) {
      const radius = DUST_RADIUS * Math.sqrt(random());
      const angle = random() * Math.PI * 2;
      const u = Math.cos(angle) * radius;
      const v = Math.sin(angle) * radius;
      const lift = (random() - 0.5) * 2 * DUST_LIFT;
      particlePosition.push(
        positions[i * 3] + tx * u + bx * v + nx * lift,
        positions[i * 3 + 1] + ty * u + by * v + ny * lift,
        positions[i * 3 + 2] + tz * u + bz * v + nz * lift,
      );
      particleNormal.push(nx, ny, nz);
      particleData.push(random(), 0.42 + random() * 0.3, exposure[i], KIND.dust);
    }
  }

  /* Orden de atrás hacia delante según la pose de reposo. */
  const total = particleData.length / 4;
  const order = new Uint32Array(total);
  const depth = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    order[i] = i;
    depth[i] = particlePosition[i * 3] * toward[0]
      + particlePosition[i * 3 + 1] * toward[1]
      + particlePosition[i * 3 + 2] * toward[2];
  }
  order.sort((a, b) => depth[a] - depth[b]);
  const sortedPosition = new Float32Array(total * 3);
  const sortedNormal = new Float32Array(total * 3);
  const sortedData = new Float32Array(total * 4);
  for (let i = 0; i < total; i++) {
    const from = order[i];
    for (let a = 0; a < 3; a++) {
      sortedPosition[i * 3 + a] = particlePosition[from * 3 + a];
      sortedNormal[i * 3 + a] = particleNormal[from * 3 + a];
    }
    for (let a = 0; a < 4; a++) sortedData[i * 4 + a] = particleData[from * 4 + a];
  }

  return {
    /* Centros originales, para localizar el punto pulsado. */
    nodes: positions,
    particles: { position: sortedPosition, normal: sortedNormal, data: sortedData },
    ribbons: {
      position: new Float32Array(ribbonPosition),
      previous: new Float32Array(ribbonPrevious),
      next: new Float32Array(ribbonNext),
      normal: new Float32Array(ribbonNormal),
      param: new Float32Array(ribbonParam),
      index: new Uint16Array(ribbonIndex),
    },
    traceCount,
    traceCurves,
    /* Distancia recorrida en cada muestra de la curva, en unidades del modelo. */
    traceTravel,
    traceLengths,
    traceEnds,
  };
}
