const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Reinicia la animación de disparo aunque ya estuviera marcada. */
function fire(element: HTMLElement) {
  if (prefersReduced()) return;
  delete element.dataset.fire;
  void element.offsetWidth;
  element.dataset.fire = "";
}

/* El reflejo que recorre el botón. Si el puntero llega durante la apertura, se completa
   el mismo. */
export function illuminate(control: HTMLElement) {
  const sheen = control.querySelector<HTMLElement>("[data-sheen]")!;
  if (prefersReduced() || sheen.getAnimations().length) return;
  sheen.animate(
    [
      { transform: "translateX(-100%)", opacity: 0 },
      { opacity: 1, offset: 0.32 },
      { opacity: 1, offset: 0.68 },
      { transform: "translateX(200%)", opacity: 0 },
    ],
    { duration: 900, easing: "cubic-bezier(0.32, 0, 0.2, 1)" },
  );
}

/* La respuesta del botón principal al puntero y al teclado: reflejo, onda y
   pulsación. Sirve para un enlace y para un botón. */
export function mountSinapsis(control: HTMLElement) {
  const layer = (name: string) => control.querySelector<HTMLElement>(`[data-${name}]`)!;
  const waves = layer("waves");
  const chip = layer("chip");
  /* Un enlace se activa con Enter. Un botón, también con Espacio. */
  const presses = (key: string) => key === "Enter" || (key === " " && control instanceof HTMLButtonElement);

  /* Onda desde un punto en coordenadas de pantalla, o desde el centro. Su
     radio llega a la esquina más lejana. */
  const pulse = (clientX?: number, clientY?: number) => {
    fire(chip);
    const rect = control.getBoundingClientRect();
    const x = clientX === undefined ? rect.width / 2 : clientX - rect.left;
    const y = clientY === undefined ? rect.height / 2 : clientY - rect.top;
    const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
    const wave = document.createElement("span");
    wave.className = waves.dataset.waves!;
    Object.assign(wave.style, {
      width: `${radius * 2}px`,
      height: `${radius * 2}px`,
      left: `${x - radius}px`,
      top: `${y - radius}px`,
    });
    waves.append(wave);
    const animation = prefersReduced()
      ? wave.animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: 320, easing: "ease-out" })
      : wave.animate([{ scale: 0.06, opacity: 1 }, { scale: 1, opacity: 0 }], { duration: 640, easing: EASE_OUT });
    animation.onfinish = () => wave.remove();
  };

  control.addEventListener("pointerenter", ({ pointerType }) => {
    if (pointerType !== "mouse") return;
    control.dataset.hover = "";
    illuminate(control);
  });
  control.addEventListener("pointerleave", () => { delete control.dataset.hover; });
  control.addEventListener("pointerdown", ({ button, clientX, clientY }) => { if (button === 0) pulse(clientX, clientY); });
  control.addEventListener("focus", () => { if (control.matches(":focus-visible")) illuminate(control); });
  control.addEventListener("blur", () => { delete control.dataset.pressed; });
  control.addEventListener("keydown", ({ key, repeat }) => {
    if (!presses(key) || repeat) return;
    control.dataset.pressed = "";
    pulse();
  });
  control.addEventListener("keyup", ({ key }) => { if (presses(key)) delete control.dataset.pressed; });
  chip.addEventListener("animationend", ({ target, animationName }) => {
    if (target !== chip) return;
    if (animationName.includes("connect")) illuminate(control);
    if (animationName.includes("chipFire")) delete chip.dataset.fire;
  });
}
