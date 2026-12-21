/* Geometría del cerebro del hero.

   La nube conserva los 8.625 centros del modelo histórico, que forman una
   lámina plegada (la corteza). De ella se deriva todo lo demás, una sola vez
   y de forma determinista:

   - Relieve: normal por componentes principales de los vecinos, orientada
     hacia fuera, y exposición (cresta frente a surco). Con eso el shader
     ilumina la forma en lugar de pintar puntos planos.
   - Tejido: polvo fino repartido en el plano tangente de cada centro.
   - Actividad: los impulsos se transmiten entre centros cercanos, con
     preferencia por las crestas y por las caras orientadas en la misma dirección.

   Los puntos salen ordenados de atrás hacia delante según la pose de reposo,
   para que la mezcla alfa respete la profundidad sin escribir en el z-buffer. */

const NEIGHBOR_RADIUS = 0.075;
const DUST_PER_NODE = 8;
const DUST_RADIUS = 0.032;
const DUST_LIFT = 0.003;
const STEM_COUNT = 720;

/* Tipos de partícula, en `aData.w`. */
const KIND = { dust: 0, node: 1 } as const;

/* Surcos en la vista lateral del modelo original (z, y en milésimas).
   Se hunden los centros cercanos antes de calcular las normales. La caída
   suave deja los dos labios del pliegue separados por una franja de sombra. */
const FOLDS = [
  [392, 20, 310, 82, 179, 65, 85, 100, -36, 135, -158, 204],
  [2, 602, -30, 471, 10, 397, -6, 337, 55, 264, 54, 184],
  [154, 548, 96, 466, 135, 380, 117, 311, 186, 221, 162, 149],
  [-148, 546, -115, 431, -130, 350, -63, 269, -77, 218],
  [546, 310, 435, 330, 349, 392, 253, 388, 210, 451, 130, 474],
  [563, 167, 476, 223, 349, 213, 304, 276, 233, 260, 180, 296],
  [343, 214, 274, 115, 277, 76],
  [310, -62, 226, -17, 127, -29, 29, 15, -60, 11, -149, 64, -236, 56, -326, 158],
  [168, -162, 75, -103, -16, -117, -103, -69, -224, -48, -277, -4],
  [-126, 399, -249, 380, -332, 422, -431, 343],
  [-236, 380, -197, 300, -230, 226, -200, 165, -237, 68],
  [-220, 286, -313, 263, -398, 307, -489, 233, -561, 242],
  [-394, 292, -419, 196, -492, 126, -559, 151],
  [-302, 49, -402, 5, -478, 62, -588, 21],
];

function foldDepth(z: number, y: number) {
  let nearest = 95 * 95;
  for (const path of FOLDS) {
    for (let i = 2; i < path.length; i += 2) {
      const dz = path[i] - path[i - 2];
      const dy = path[i + 1] - path[i - 1];
      const az = z - path[i - 2];
      const ay = y - path[i - 1];
      const t = Math.min(1, Math.max(0, (az * dz + ay * dy) / (dz * dz + dy * dy)));
      nearest = Math.min(nearest, (az - t * dz) ** 2 + (ay - t * dy) ** 2);
    }
  }
  return Math.exp(-nearest / (37 * 37));
}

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

export function buildBrainGeometry(raw: ArrayBuffer, view: readonly number[], focal: number) {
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

  const folds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    const z = positions[i * 3 + 2];
    const side = Math.min(1, Math.max(0, (Math.abs(x) - 0.10) / 0.17));
    const depth = side * foldDepth(source[i * 3 + 2] * 1000, source[i * 3 + 1] * 1000);
    folds[i] = depth;
    positions[i * 3] -= Math.sign(x) * depth * 0.048;
    positions[i * 3 + 1] -= y * depth * 0.09;
    positions[i * 3 + 2] -= z * depth * 0.07;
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

  /* Profundidad en reposo. Una huella difusa por centro rebaja la tinta
     de las capas de atrás sin eliminar su transparencia al girar. */
  const width = 128;
  const limit = (n: number) => Math.min(width - 4, Math.max(3, Math.floor(n * width)));
  const cellAt = (x: number, y: number) => limit(y) * width + limit(x);
  const front = new Float32Array(width * width).fill(-Infinity);
  const px = new Float32Array(count);
  const py = new Float32Array(count);
  const pz = new Float32Array(count);
  const weight = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const x = positions[3 * i];
    const y = positions[3 * i + 1];
    const z = positions[3 * i + 2];
    const distance = x * view[2] + y * view[6] + z * view[10] + view[14];
    px[i] = 0.5 - focal * (x * view[0] + y * view[4] + z * view[8] + view[12]) / distance;
    py[i] = 0.5 + focal * (x * view[1] + y * view[5] + z * view[9] + view[13]) / distance;
    pz[i] = distance;
    const cell = cellAt(px[i], py[i]);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const j = cell + dy * width + dx;
        front[j] = Math.max(front[j], distance - 0.007 * (dx * dx + dy * dy));
      }
    }
  }
  for (let i = 0; i < count; i++) {
    const cell = cellAt(px[i], py[i]);
    const behind = front[cell] - pz[i];
    weight[i] = 0.67 + 0.33 * Math.exp(-behind * 9);
  }

  /* Un foco se elige una sola vez en la vista de reposo. A partir de ahí
     viaja con la nube, incluso cuando el usuario inclina la pieza. */
  function surfaceNode(u: number, v: number) {
    let best = Infinity;
    let node = 0;
    for (let i = 0; i < count; i++) {
      const cost = (px[i] - u) ** 2 + (py[i] - v) ** 2
        + 0.012 * (1 - weight[i]) + 0.001 * (1 - exposure[i]);
      if (cost < best) {
        best = cost;
        node = i;
      }
    }
    return node;
  }

  /* Tiempo de llegada por el camino más corto sobre los pliegues.
     Los 255 instantes caben en un byte. 255 se reserva para los centros
     inactivos. La rejilla es la misma que usamos para las normales. */
  const queue: number[][] = Array.from({ length: 255 }, () => []);
  function propagate(sourceNode: number, reach: number) {
    const delay = new Uint8Array(count).fill(255);
    delay[sourceNode] = 0;
    queue[0].push(sourceNode);
    for (let t = 0; t < queue.length; t++) {
      const bucket = queue[t];
      for (const i of bucket) {
        if (delay[i] !== t) continue;
        forNeighbors(i, (j, distanceSq) => {
          if (delay[j] <= t || distanceSq > 0.055 ** 2) return;
          const alignment = normals[3 * i] * normals[3 * j]
            + normals[3 * i + 1] * normals[3 * j + 1]
            + normals[3 * i + 2] * normals[3 * j + 2];
          if (alignment < 0.12) return;
          const resistance = 0.72 + 1.48 * folds[j] + 0.88 * (1 - alignment) + 0.27 * (1 - exposure[j]);
          const next = t + Math.max(1, Math.round(255 * Math.sqrt(distanceSq) * resistance / reach));
          if (next >= delay[j]) return;
          delay[j] = next;
          queue[next].push(j);
        });
      }
      bucket.length = 0;
    }
    return delay;
  }

  /* ── Partículas: nodos y polvo ──────────────────────────────────────── */
  const total = count * (DUST_PER_NODE + 1) + STEM_COUNT;
  const particlePosition = new Float32Array(total * 3);
  const particleNormal = new Float32Array(total * 3);
  const particleData = new Float32Array(total * 4);
  let cursor = 0;
  function particle(
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    seed: number, scale: number, light: number, kind: number,
  ) {
    const i = cursor++;
    particlePosition[3 * i] = x;
    particlePosition[3 * i + 1] = y;
    particlePosition[3 * i + 2] = z;
    particleNormal[3 * i] = nx;
    particleNormal[3 * i + 1] = ny;
    particleNormal[3 * i + 2] = nz;
    particleData[4 * i] = seed;
    particleData[4 * i + 1] = scale;
    particleData[4 * i + 2] = light;
    particleData[4 * i + 3] = kind;
  }

  /* Cada cúmulo comparte la luz de su centro. El surco apaga la luz
     ambiental sin afectar a la exposición que guía los impulsos. */
  const lightAt = (i: number) => (0.46 + 0.54 * exposure[i]) * (1 - folds[i]);
  for (let i = 0; i < count; i++) {
    const scale = (0.55 + 0.58 * Math.pow(random(), 8)) * (1 + 0.27 * folds[i]) * weight[i];
    particle(
      positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
      normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2],
      random(), scale, lightAt(i), KIND.node,
    );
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
    /* El ángulo áureo reparte el polvo sin formar grumos ni filas. */
    const rotation = random() * Math.PI * 2;
    const light = lightAt(i);
    for (let k = 0; k < DUST_PER_NODE; k++) {
      const radius = DUST_RADIUS * Math.sqrt((k + 0.5 + random() * 0.5) / DUST_PER_NODE);
      const angle = rotation + k * 2.39996323 + random() * 0.32;
      const u = Math.cos(angle) * radius;
      const v = Math.sin(angle) * radius;
      const lift = (random() - 0.5) * 2 * DUST_LIFT;
      particle(
        positions[i * 3] + tx * u + bx * v + nx * lift,
        positions[i * 3 + 1] + ty * u + by * v + ny * lift,
        positions[i * 3 + 2] + tz * u + bz * v + nz * lift,
        nx, ny, nz, random(),
        (0.318 + random() * 0.22) * (1 + 0.18 * folds[i]) * weight[i],
        light, KIND.dust,
      );
    }
  }

  /* El extremo del tronco apenas tiene una veintena de muestras. Se
     interpola su contorno entre la base de la corteza y el último centro,
     con grano más fino para no convertirlo en una mancha de tinta. */
  for (let i = 0; i < STEM_COUNT; i++) {
    const t = random();
    const angle = random() * Math.PI * 2;
    const radius = (0.069 - t * 0.031) * (0.65 + 0.42 * random());
    const x = Math.cos(angle);
    const z = Math.sin(angle);
    particle(
      x * radius - centroid[0],
      -0.245 - t * 0.222 - centroid[1],
      -0.082 - 0.154 * t + z * radius - centroid[2],
      x, 0, z, random(), 0.24 + random() * 0.27, 0.5, KIND.dust,
    );
  }

  /* Orden estable de atrás hacia delante. Los índices se agrupan en
     capas de profundidad sin mover los atributos. */
  const layers = 1024;
  const offsets = new Uint32Array(layers);
  const layer = new Uint16Array(total);
  const order = new Uint32Array(total);
  for (let i = 0; i < total; i++) {
    const depth = particlePosition[i * 3] * view[2]
      + particlePosition[i * 3 + 1] * view[6]
      + particlePosition[i * 3 + 2] * view[10];
    layer[i] = Math.max(0, Math.min(layers - 1, Math.floor((depth + 1) * layers / 2)));
    offsets[layer[i]]++;
  }
  for (let i = 1; i < layers; i++) offsets[i] += offsets[i - 1];
  for (let i = total - 1; i >= 0; i--) order[--offsets[layer[i]]] = i;

  /* Cada centro y su polvo comparten el instante de llegada. Las cuatro
     componentes guardan dos impulsos espontáneos y dos del puntero. */
  function writePulse(arrival: Uint8Array, slot: number, delays: Uint8Array) {
    for (let i = 0; i < count; i++) {
      arrival[i * 4 + slot] = delays[i];
      const first = count + i * DUST_PER_NODE;
      for (let k = 0; k < DUST_PER_NODE; k++) {
        arrival[(first + k) * 4 + slot] = delays[i];
      }
    }
  }

  return {
    nodes: positions,
    particles: { position: particlePosition, normal: particleNormal, data: particleData, index: order },
    surfaceNode,
    propagate,
    writePulse,
  };
}
