import { shoot } from "../projects/wall/turn";
import { bring } from "./bring";
import { Bridge } from "./bridge/bridge";
import { listen } from "./gestures";
import { Landscape } from "./landscape";
import { describe, isOpen, itemsOf, measure, questionOf, REDUCED, reveal, seal, TWO_COLUMNS, twoColumns, unseal } from "./state";

/* Milisegundos que tarda la señal en llegar al relieve, y la primera vez. */
const SIGNAL = 480;
const FIRST = 680;
/* Al acabar el cierre más lento, lo cerrado queda al alcance del buscador y
   cada relieve, a la medida de su hueco. */
const CLOSED = 400;

/* Abre y cierra respuestas. En dos columnas hay siempre una. En una columna
   pueden quedar varias: nada se mueve bajo el dedo al abrir otra. */
export class Answers {
  readonly landscape: Landscape;
  readonly bridge: Bridge;
  private readonly root: HTMLElement;
  private readonly size: ResizeObserver;
  private readonly arrival: IntersectionObserver;
  private readonly stop = new AbortController();
  /* La última que se abrió. */
  private current: HTMLElement;
  private closing = 0;
  private wide = 0;
  private screen = "";

  constructor(root: HTMLElement) {
    this.root = root;
    this.current = itemsOf(root).find(isOpen) ?? itemsOf(root)[0];
    this.landscape = new Landscape(root);
    this.bridge = new Bridge(root);
    this.size = new ResizeObserver(([{ contentRect: { width } }]) => this.stretch(width));
    this.size.observe(root);
    this.arrival = new IntersectionObserver((entries) => this.arrive(entries[entries.length - 1]), { rootMargin: "0px 0px -25%" });
    this.arrival.observe(questionOf(this.current));

    const { signal } = this.stop;
    listen(root, this, signal);
    window.matchMedia(TWO_COLUMNS).addEventListener("change", () => this.arrange(), { signal });
    window.matchMedia(REDUCED).addEventListener("change", ({ matches }) => {
      describe(root);
      this.bridge.wake();
      if (matches && isOpen(this.current)) this.landscape.call(this.current, 0);
    }, { signal });
    window.addEventListener("hashchange", () => this.follow(), { signal });
    window.addEventListener("resize", () => this.resize(), { signal });
    /* Abierta en una pestaña de fondo, la página aún no conoce el alto de las
       cerradas: se mide la primera vez que se ve. */
    document.addEventListener("visibilitychange", () => this.refresh(), { once: true, signal });
    document.fonts.ready.then(() => { if (!signal.aborted) this.refresh(); });

    this.update();
    this.follow();
  }

  open(item: HTMLElement) {
    const { root } = this;
    root.dataset.seen = root.dataset.touched = "";
    if (twoColumns()) for (const other of itemsOf(root)) if (other !== item) delete other.dataset.open;
    reveal(item);
    this.current = item;
    this.arrival.disconnect();
    this.update();
    this.signal(item);
    this.landscape.call(item, SIGNAL);
  }

  /* En dos columnas se repite la escena sin cerrar la respuesta. */
  press(item: HTMLElement) {
    if (twoColumns()) return this.open(item);
    if (!isOpen(item)) {
      this.open(item);
      return bring(item);
    }
    this.root.dataset.touched = "";
    delete item.dataset.open;
    this.update();
  }

  dispose() {
    this.stop.abort();
    this.size.disconnect();
    this.arrival.disconnect();
    this.landscape.dispose();
    this.bridge.dispose();
    clearTimeout(this.closing);
  }

  /* La tinta recorre el signo y sale hacia la fibra. */
  private signal(item: HTMLElement) {
    shoot(questionOf(item));
    this.bridge.wake();
  }

  /* En una columna, el alto cambia en cada fotograma mientras una respuesta se abre y
     nada de lo que se mide depende de él. */
  private stretch(width: number) {
    if (!twoColumns() && width === this.wide) return;
    this.wide = width;
    this.bridge.fit(measure(this.root));
  }

  /* En un teléfono, la barra del navegador y el teclado cambian solo el alto. */
  private resize() {
    const screen = `${window.innerWidth}@${window.devicePixelRatio}`;
    if (!twoColumns() && screen === this.screen) return;
    this.screen = screen;
    this.refresh();
  }

  /* Con otra ventana u otra letra, lo sellado vuelve a medirse. En una columna
     lo cerrado no ocupa nada. */
  private refresh() {
    if (twoColumns()) unseal(this.root);
    this.update();
  }

  private update() {
    describe(this.root);
    this.bridge.fit(measure(this.root));
    clearTimeout(this.closing);
    this.closing = window.setTimeout(() => { seal(this.root); this.landscape.fit(); }, CLOSED);
  }

  /* La primera vez que se ve la sección, el punto sale solo. */
  private arrive({ isIntersecting, boundingClientRect }: IntersectionObserverEntry) {
    if (!isIntersecting && boundingClientRect.top > 0) return;
    this.arrival.disconnect();
    if (this.root.dataset.seen !== undefined) return this.landscape.call(this.current, 0);
    this.root.dataset.seen = "";
    this.signal(this.current);
    this.landscape.call(this.current, FIRST);
  }

  /* La ventana pasa de una columna a dos, o al revés. Sigue la última. */
  private arrange() {
    unseal(this.root);
    for (const item of itemsOf(this.root)) {
      item.toggleAttribute("data-open", item === this.current);
    }
    this.update();
    if (this.root.dataset.seen !== undefined) this.landscape.call(this.current, 0);
  }

  /* Cada pregunta tiene su dirección: `/#faq-cost` llega con ella abierta. */
  private follow() {
    const item = document.getElementById(location.hash.slice(1))?.closest<HTMLElement>("[data-item]");
    if (item && this.root.contains(item)) this.open(item);
  }
}
