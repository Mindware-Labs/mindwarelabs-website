import type { FaqKey } from "@/lib/faq";
import type { View } from "./camera";
import { gapOf } from "./canvas";
import type { Draw } from "./figures/scene";
import { scenes } from "./figures/scenes";
import type { Order } from "./figures/cast.worker";
import { type Cast, Workshop } from "./figures/solids";
import type { Pose } from "./figures/stipple";
import { Foundry } from "./foundry";

/* Límite para pantallas enormes, en unidades de dibujo. */
const LEAST_GAP = 0.62;
/* Milisegundos de cada fotograma para construir la escena que viene, si no hay
   un worker que lo haga. */
const SPARE = 4;
/* Cuánto puede cambiar la escala, mientras el texto se acomoda o se mueve la
   ventana, sin rehacer las nubes de granos. */
const SLACK = 0.04;

type Built = { pose: Pose; draw: Draw; make: Workshop };

const keys = Object.keys(scenes) as FaqKey[];

/* Guarda los cuerpos de las escenas, hechos a la medida del hueco. Los construye
   un worker: primero los de la escena que se ha pedido y después, con todo quieto,
   los demás. */
export class Studio {
  /* Píxeles CSS por unidad de dibujo y separación entre granos en esas
     unidades. */
  scale = 0;
  gap = 1;
  /* Cambia cuando las nubes se rehacen a otra medida. */
  batch = 0;
  private density = 0;
  private next?: Workshop;
  private wanted?: FaqKey;
  private eager = false;
  private readonly built = new Map<FaqKey, Built>();
  /* Lo hecho de cada escena y para qué medida. Las superficies sirven en todas.
     Las nubes, en la suya y mientras llegan las nuevas. */
  private readonly known = new Map<FaqKey, Cast & { gap: number }>();
  private readonly foundry = new Foundry((cast, order) => {
    this.receive(cast, order);
    this.order();
  });

  /* La separación entre granos se mide en píxeles, así que otra escala pide
     otras nubes. */
  fit({ height, half, density }: View, room: number) {
    const scale = Math.min(half * 0.0086, room * 0.0042, height * 0.0039);
    if (density === this.density && Math.abs(scale / this.scale - 1) < SLACK) return;
    for (const [key, { make }] of this.built) this.known.set(key, { ...make.done, gap: this.known.get(key)?.gap ?? this.gap });
    this.density = density;
    this.scale = scale;
    this.gap = Math.max(LEAST_GAP, gapOf(density) / scale);
    this.built.clear();
    this.next = undefined;
    this.batch++;
  }

  /* Lo que falte de sus cuerpos se construye al dibujarlos. */
  sceneOf(key: FaqKey) {
    const ready = this.built.get(key);
    if (ready) return ready;
    const make = new Workshop(this.gap);
    const scene = { pose: scenes[key].pose, draw: scenes[key].build(make), make };
    this.built.set(key, scene);
    const known = this.known.get(key);
    /* Sin worker, las nubes de otra medida se rehacen aquí mismo. */
    if (known) make.adopt(this.foundry.open || known.gap === this.gap ? known : { ...known, clouds: [] });
    return scene;
  }

  /* Adelanta los cuerpos de la escena que viene. */
  prepare(key: FaqKey) {
    this.next = this.sceneOf(key).make;
    this.wanted = key;
    this.order();
  }

  /* Si los cuerpos de esa escena ya están hechos. */
  has(key: FaqKey) {
    return this.built.get(key)?.make.whole ?? false;
  }

  /* Devuelve `true` si queda alguno por hacer. */
  work(spare = SPARE) {
    if (!this.next) return false;
    const more = this.foundry.open ? !this.next.whole : this.next.work(spare);
    if (!more) this.next = undefined;
    return more;
  }

  /* Las escenas que aún no se han pedido. Sin worker, lo que quepa en el rato
     libre: devuelve `true` si queda. */
  ahead(spare: number) {
    if (!this.scale) return false;
    this.eager = true;
    this.order();
    if (this.foundry.open) return false;
    if (this.work(spare)) return true;
    const key = keys.find((other) => !this.built.has(other));
    if (key) this.prepare(key);
    return Boolean(key);
  }

  /* Una petición explícita conserva su prioridad. Al terminar el encargo
     en curso, el worker se cierra hasta que vuelva a verse el paisaje. */
  pauseAhead() {
    this.eager = false;
  }

  dispose() {
    this.foundry.close();
  }

  /* Encarga la escena pedida o, si ya está, la siguiente que falte. */
  private order() {
    const missing = (key: FaqKey) => this.known.get(key)?.gap !== this.gap;
    const key = this.wanted && missing(this.wanted) ? this.wanted : this.eager ? keys.find(missing) : undefined;
    if (key) this.foundry.ask({ key, gap: this.gap, solids: !this.known.get(key)?.solids.every(Boolean) });
  }

  private receive({ clouds, solids }: Cast, { key, gap }: Order) {
    const make = this.built.get(key)?.make;
    /* Unas nubes nuevas relevan a las que estaban en la tarjeta gráfica. */
    if (make?.done.clouds.some(Boolean)) this.batch++;
    make?.adopt({ clouds, solids });
    this.known.set(key, { gap, clouds, solids: make?.done.solids ?? (solids.length ? solids : this.known.get(key)?.solids ?? []) });
  }
}
