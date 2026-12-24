/* La forma que toma la fibra cuando una pregunta tira de ella: una tractriz.
   Sale tangente a la fibra y se afila hasta quedar en un hilo, sin esquinas. */

/* Meridianos en la boca. Al estrecharse se queda uno de cada dos. */
const MERIDIANS = 17;
/* Distancia entre anillos y la mínima entre meridianos, en píxeles. */
const PITCH = 3.7;
const CLOSEST = 2.3;
/* Donde la bocina ya cabe dentro del hilo. */
const THROAT = 0.9;
/* La luz de la página: desde arriba a la izquierda y algo de frente. */
const LIGHT = [-0.45, -0.68, 0.58] as const;

export type Horn = {
  radius: number;
  /* De la fibra a la garganta. El hilo entra por ella y se disuelve en `fade`. */
  length: number;
  fade: number;
  /* Cinco datos por grano: distancia a la fibra, altura sobre el eje, radio,
     tono y rango. Los de rango mayor aparecen cuando la bocina se estira. */
  grains: Float32Array;
};

/* Distancia a la fibra del anillo que mide `ring` de radio. */
function awayOf(ring: number, radius: number) {
  const t = Math.acosh(Math.max(1, radius / ring));
  return radius * (t - Math.tanh(t));
}

/* De 0, en sombra, a 1. La boca mira a la pregunta y el cuello, hacia fuera. */
function lightOn(angle: number, tilt: number) {
  const side = Math.sqrt(1 - tilt * tilt);
  const facing = -tilt * LIGHT[0] + side * (Math.sin(angle) * LIGHT[1] + Math.cos(angle) * LIGHT[2]);
  return Math.min(1, Math.max(0, 0.46 + 0.6 * facing));
}

export function hornOf(radius: number): Horn {
  const grains: number[] = [];
  let lines = MERIDIANS;
  for (let index = 0; ; index++) {
    /* El radio cae con la longitud recorrida sobre la superficie. */
    const ring = radius * Math.exp(-index * PITCH / radius);
    if (ring < THROAT) break;
    while (lines > 3 && Math.PI * ring / (lines - 1) < CLOSEST) lines = (lines + 1) / 2;
    const away = awayOf(ring, radius);
    const rank = index % 4 === 0 ? 0 : index % 2 === 0 ? 1 : 2;
    /* En la garganta el grano no es más grueso que el hilo. */
    const body = 0.55 + 0.45 * Math.min(1, (ring - THROAT) / 5);
    for (let line = 0; line < lines; line++) {
      const angle = (line / (lines - 1) - 0.5) * Math.PI;
      const tone = lightOn(angle, ring / radius);
      /* Como en un grabado: en sombra el grano engorda y con luz se afina. */
      grains.push(away, Math.sin(angle) * ring, (1.34 - 0.72 * tone) * body, tone, rank);
    }
  }
  return {
    radius,
    length: awayOf(THROAT, radius),
    fade: awayOf(radius * 0.22, radius),
    grains: Float32Array.from(grains),
  };
}
