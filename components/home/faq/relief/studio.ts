import type { FaqKey } from "@/lib/faq";
import type { View } from "./camera";
import { spacingOf } from "./canvas";
import { errors, privacy, support } from "./figures/care";
import { cost, time } from "./figures/plan";
import { existing, projects } from "./figures/product";
import type { Draw, Scene } from "./figures/scene";
import { Workshop } from "./figures/solids";
import type { Pose } from "./figures/stipple";

const scenes: Record<FaqKey, Scene> = { projects, existing, cost, time, privacy, errors, support };

/* Límite para pantallas enormes, en unidades de dibujo. */
const LEAST_GAP = 0.62;
/* Cuánto puede cambiar la escala, mientras el texto se acomoda o se mueve la
   ventana, sin rehacer los cuerpos. */
const SLACK = 0.04;

type Built = { pose: Pose; draw: Draw; make: Workshop };

/* Guarda los cuerpos de las escenas ya vistas, hechos a la medida del hueco. */
export class Studio {
  /* Píxeles CSS por unidad de dibujo y separación entre granos en esas
     unidades. */
  scale = 0;
  gap = 1;
  /* Cambia cuando los cuerpos se rehacen a otra medida. */
  batch = 0;
  private density = 0;
  private next?: Workshop;
  private readonly built = new Map<FaqKey, Built>();

  /* La separación entre granos se mide en píxeles, así que otra escala pide
     otros cuerpos. */
  fit({ height, half, density }: View, room: number) {
    const scale = Math.min(half * 0.0086, room * 0.0042, height * 0.0039);
    if (density === this.density && Math.abs(scale / this.scale - 1) < SLACK) return;
    this.density = density;
    this.scale = scale;
    this.gap = Math.max(LEAST_GAP, spacingOf(density) / density / scale);
    this.built.clear();
    this.next = undefined;
    this.batch++;
  }

  /* Los cuerpos se construyen la primera vez que se ve la escena. */
  sceneOf(key: FaqKey) {
    const known = this.built.get(key);
    if (known) return known;
    const make = new Workshop(this.gap);
    const scene = { pose: scenes[key].pose, draw: scenes[key].build(make), make };
    this.built.set(key, scene);
    return scene;
  }

  /* Adelanta los cuerpos de la escena que viene, uno por fotograma. */
  prepare(key: FaqKey) {
    this.next = this.sceneOf(key).make;
  }

  /* Devuelve `true` si queda alguno por hacer. */
  work() {
    if (this.next && !this.next.work()) this.next = undefined;
    return Boolean(this.next);
  }

  /* Un cuerpo más de las escenas que aún no se han pedido. Devuelve `true` si
     quedan. */
  ahead() {
    if (!this.scale) return false;
    if (this.work()) return true;
    const key = (Object.keys(scenes) as FaqKey[]).find((other) => !this.built.has(other));
    if (key) this.prepare(key);
    return Boolean(key);
  }
}
