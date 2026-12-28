import { register } from "../../../scripts/passage/stops";

/* La confirmación llega con el primer envío y se queda en la página después de
   irse: así puede despedirse. Recibe el foco, y un lector la anuncia al llegar. */
export class Done {
  private readonly root: HTMLElement;
  private readonly onAgain: () => void;
  private layer: HTMLElement | null = null;

  constructor(root: HTMLElement, onAgain: () => void) {
    this.root = root;
    this.onAgain = onAgain;
    /* Al volver a la sección, la confirmación puede quedar más abajo. */
    register("#contact", { arrive: () => { if (this.layer?.dataset.open !== undefined) this.show("instant"); } });
  }

  open(name: string) {
    const layer = this.layer ??= this.create();
    const thanks = layer.querySelector<HTMLElement>("[data-thanks]")!;
    thanks.textContent = thanks.dataset.thanks!.replace("{name}", () => name);
    layer.inert = false;
    layer.dataset.open = "";
    if (!layer.isConnected) this.root.append(layer);

    /* En una columna se centra en lo que la persona está viendo. */
    const pair = layer.firstElementChild as HTMLElement;
    const from = window.innerHeight / 2 - layer.getBoundingClientRect().top - pair.offsetHeight / 2;
    layer.style.setProperty("--from", `${Math.max(0, from)}px`);
    layer.querySelector("h2")!.focus({ preventScroll: true });
    this.show(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
  }

  close() {
    if (!this.layer) return;
    delete this.layer.dataset.open;
    this.layer.inert = true;
  }

  private show(behavior: ScrollBehavior) {
    this.layer!.firstElementChild!.scrollIntoView({ block: "nearest", behavior });
  }

  private create() {
    const { content } = this.root.querySelector<HTMLTemplateElement>("[data-done-template]")!;
    const layer = content.querySelector("[data-done]")!.cloneNode(true) as HTMLElement;
    layer.querySelector("button")!.addEventListener("click", this.onAgain);
    return layer;
  }
}
