/* Un impulso recorre las fibras de la persona al estudio, vuelve en sentido
   contrario o sale del centro hacia los dos lados. */
type Kind = "out" | "back" | "burst";

const WAY: Record<Kind, number> = { out: -1, back: 1, burst: 0 };
/* Unidades por segundo. */
const SPEED = 1150;

type Wave = { head: number; force: number; kind: Kind };

export class Impulses {
  /* Tres a la vez: cabeza, fuerza y sentido. Es lo que recibe el sombreador. */
  readonly waves = new Float32Array(9);
  private live: Wave[] = [];
  /* Largo de los dos brazos. */
  private reach = 300;

  fit(reach: number) {
    this.reach = reach;
  }

  launch(kind: Kind, force: number) {
    const head = kind === "burst" ? 0 : -WAY[kind] * this.reach;
    this.live = [...this.live.slice(-2), { head, force, kind }];
  }

  /* Avisa en `onMeet` cuando uno que va al estudio llega al hueco. Devuelve
     `true` mientras quede alguno. */
  step(delta: number, onMeet: () => void) {
    const far = 1.25 * this.reach;
    for (const wave of this.live) {
      const before = wave.head;
      wave.head += (WAY[wave.kind] || 1) * SPEED * delta;
      if (wave.kind === "out" && before > 0 && wave.head <= 0) onMeet();
    }
    this.live = this.live.filter(({ head }) => Math.abs(head) <= far);
    this.waves.fill(0);
    this.live.forEach(({ head, force, kind }, i) => {
      /* Se apaga al llegar a los extremos. */
      const fade = 1 - Math.max(0, Math.abs(head) - (WAY[kind] * head > 0 || kind === "burst" ? 0.3 * far : far)) / (0.7 * far);
      this.waves.set([head, force * Math.max(0, fade), WAY[kind]], i * 3);
    });
    return this.live.length > 0;
  }
}
