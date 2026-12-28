import type { FaqKey } from "@/lib/faq";
import { calm } from "../../scripts/calm";
import { register } from "../../scripts/passage/stops";
import type { Relief } from "./relief/relief";
import type { Scene } from "./relief/stage";
import { describe, isOpen, itemsOf, still, twoColumns } from "./state";

/* Pantalla y media antes: el muro de proyectos aún está fijo y tiene pausas entre
   giros. Más cerca coincidiría con el último y con la salida del muro. */
const AHEAD = "150% 0px";

/* Carga el relieve al acercarse a la sección, o a su enlace, y le pide la figura de cada
   respuesta. Sin WebGL 2, o con colores forzados, solo queda el texto. */
export class Landscape {
  private readonly root: HTMLElement;
  private readonly near: IntersectionObserver;
  private readonly leave: () => void;
  private relief: Relief | null = null;
  private item: HTMLElement | null = null;
  /* La respuesta que espera su señal. */
  private awaited: HTMLElement | null = null;
  private asked = false;
  private readonly life = new AbortController();
  private signal = 0;
  private turn = 0;

  constructor(root: HTMLElement) {
    this.root = root;
    this.near = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) this.load();
    }, { rootMargin: AHEAD });
    this.leave = register("#faq", { approach: () => this.load() });
    this.asked = window.matchMedia("(forced-colors: active)").matches;
    if (this.asked) this.flatten();
    else this.near.observe(root);
  }

  /* La señal tarda en llegar al relieve. Mientras, el paisaje hace sitio. */
  call(item: HTMLElement, wait: number) {
    /* Al reabrir una respuesta, su figura sigue ahí: no se deshace para repetirla. */
    if (!still() && !twoColumns() && this.relief?.holds(this.sceneOf(item))) return;
    clearTimeout(this.signal);
    this.awaited = null;
    if (still()) return this.show(item);
    this.relief?.bow(this.sceneOf(item));
    this.awaited = item;
    this.signal = window.setTimeout(() => {
      this.awaited = null;
      if (isOpen(item)) this.show(item);
    }, wait);
  }

  /* Si a otras les falta su copia, el lienzo pasa antes por ellas: una en cada
     fotograma, para que la página no se detenga. Al cambiar de medida la figura no
     repite su entrada. */
  private show(item: HTMLElement, enters = true) {
    this.item = item;
    cancelAnimationFrame(this.turn);
    const [other] = this.bare(item);
    this.relief?.show(this.sceneOf(other ?? item), Boolean(other) || enters);
    if (other) this.turn = requestAnimationFrame(() => this.show(item, enters));
  }

  /* En una columna pueden quedar varias abiertas y solo hay un lienzo. Las demás
     conservan una copia de su figura. Aquí están las que no la tienen, porque se
     abrieron deprisa, o la tienen de otra medida, porque giró el teléfono. La que
     espera su señal no cuenta: se vería completa antes de formarse. */
  private bare(item: HTMLElement) {
    const { relief } = this;
    if (!relief || twoColumns()) return [];
    return itemsOf(this.root).filter((other) => other !== item && other !== this.awaited && isOpen(other) && !relief.holds(this.sceneOf(other)));
  }

  /* La ventana cambió, o pasó a una pantalla más densa sin cambiar de medida. */
  fit() {
    if (!this.item) return;
    if (this.bare(this.item).length) this.show(this.item, false);
    else this.relief?.fit();
  }

  touch(clientX: number, clientY: number, pressed: boolean) {
    this.relief?.touch(clientX, clientY, pressed);
  }

  dispose() {
    this.life.abort();
    clearTimeout(this.signal);
    cancelAnimationFrame(this.turn);
    this.leave();
    this.near.disconnect();
    this.relief?.dispose();
  }

  private load() {
    if (this.asked) return;
    this.asked = true;
    this.near.disconnect();
    Promise.all([import("./relief/relief"), calm(this.life.signal)]).then(([{ Relief }]) => {
      if (this.life.signal.aborted) return;
      this.relief = new Relief(() => this.flatten());
      if (this.item) return this.show(this.item);
      const first = this.awaited ?? itemsOf(this.root).find(isOpen);
      if (first) this.relief.prepare(this.sceneOf(first));
    }).catch(() => this.flatten());
  }

  private flatten() {
    if (this.life.signal.aborted) return;
    this.root.dataset.flat = "";
    describe(this.root);
    this.relief?.dispose();
    this.relief = null;
  }

  private sceneOf(item: HTMLElement): Scene {
    const wide = twoColumns();
    return {
      key: item.dataset.item as FaqKey,
      place: {
        host: (wide ? this.root : item).querySelector<HTMLElement>(wide ? "[data-stage]" : "[data-slot]")!,
        column: item.querySelector<HTMLElement>("[data-copy]")!,
        wide,
      },
    };
  }
}
