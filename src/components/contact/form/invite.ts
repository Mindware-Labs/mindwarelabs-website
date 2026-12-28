import { illuminate } from "../../ui/sinapsis/sinapsis";

/* El botón invita a enviar en dos momentos: al llegar a él y cuando el formulario está
   listo. La flecha despega, cruza su disco y vuelve a entrar mientras pasa la luz.
   Son pocas veces, y nunca mientras se escribe. */
const PAUSE = 900;
const AGAIN = 5000;
const TIMES = 3;

export class Invite {
  private readonly send: HTMLElement;
  private readonly arrow: SVGElement;
  private timer = 0;
  private left = TIMES;

  constructor(send: HTMLElement) {
    this.send = send;
    this.arrow = send.querySelector<SVGElement>("[data-arrow]")!;
    const arrival = new IntersectionObserver(([{ isIntersecting }]) => {
      if (!isIntersecting) return;
      arrival.disconnect();
      if (!this.timer) this.timer = window.setTimeout(() => { this.timer = 0; this.launch(); }, PAUSE);
    }, { threshold: 1 });
    arrival.observe(send);
  }

  /* Se llama con cada cambio: cada tecla vuelve a empezar la espera. */
  ready(complete: boolean) {
    const before = this.send.hasAttribute("data-complete");
    this.send.toggleAttribute("data-complete", complete);
    if (!complete) {
      if (before) this.stop();
      this.left = TIMES;
      return;
    }
    this.wait(PAUSE);
  }

  stop() {
    window.clearTimeout(this.timer);
    this.timer = 0;
    this.arrow.getAnimations().forEach((animation) => animation.cancel());
  }

  private wait(time: number) {
    window.clearTimeout(this.timer);
    if (!this.left) return;
    this.timer = window.setTimeout(() => {
      this.left--;
      this.launch();
      this.wait(AGAIN);
    }, time);
  }

  private launch() {
    /* Si ya se está señalando, responde el botón. */
    if (this.send.matches(":hover, :focus-visible, [data-busy]") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    illuminate(this.send);
    this.arrow.animate([
      { translate: "0 0", easing: "cubic-bezier(0.5, 0, 0.7, 0.6)" },
      { translate: "24px -24px", offset: 0.4, easing: "steps(1)" },
      { translate: "-24px 24px", offset: 0.42, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      { translate: "0 0" },
    ], { duration: 820 });
  }
}
