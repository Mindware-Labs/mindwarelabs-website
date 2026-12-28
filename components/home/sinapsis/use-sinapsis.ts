import { type FocusEvent, type KeyboardEvent, type PointerEvent, useMemo, useRef } from "react";
import styles from "./sinapsis.module.css";

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Un enlace se activa con Enter. Un botón, también con Espacio. */
const presses = ({ key, currentTarget }: KeyboardEvent<HTMLElement>) =>
  key === "Enter" || (key === " " && currentTarget instanceof HTMLButtonElement);

/* Reinicia la animación de disparo aunque ya estuviera marcada. */
function fire(el: HTMLElement | null) {
  if (!el || prefersReduced()) return;
  delete el.dataset.fire;
  void el.offsetWidth;
  el.dataset.fire = "";
}

/* La respuesta del botón principal al puntero y al teclado: reflejo, onda y
   pulsación. Sirve para un enlace y para un botón. */
export function useSinapsis() {
  const sheen = useRef<HTMLSpanElement>(null);
  const waves = useRef<HTMLSpanElement>(null);
  const chip = useRef<HTMLSpanElement>(null);

  return useMemo(() => {
    /* Si el puntero llega durante la apertura, se completa el mismo reflejo. */
    const illuminate = () => {
      const light = sheen.current;
      if (!light || prefersReduced() || light.getAnimations().length) return;
      light.animate(
        [
          { transform: "translateX(-100%)", opacity: 0 },
          { opacity: 1, offset: 0.32 },
          { opacity: 1, offset: 0.68 },
          { transform: "translateX(200%)", opacity: 0 },
        ],
        { duration: 900, easing: "cubic-bezier(0.32, 0, 0.2, 1)" },
      );
    };

    /* Onda desde un punto en coordenadas de pantalla, o desde el centro. Su
       radio llega a la esquina más lejana. */
    const pulse = (control: HTMLElement, clientX?: number, clientY?: number) => {
      fire(chip.current);
      const layer = waves.current;
      if (!layer) return;
      const rect = control.getBoundingClientRect();
      const x = clientX === undefined ? rect.width / 2 : clientX - rect.left;
      const y = clientY === undefined ? rect.height / 2 : clientY - rect.top;
      const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
      const wave = document.createElement("span");
      wave.className = styles.wave;
      Object.assign(wave.style, {
        width: `${radius * 2}px`,
        height: `${radius * 2}px`,
        left: `${x - radius}px`,
        top: `${y - radius}px`,
      });
      layer.append(wave);
      const animation = prefersReduced()
        ? wave.animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: 320, easing: "ease-out" })
        : wave.animate([{ scale: 0.06, opacity: 1 }, { scale: 1, opacity: 0 }], { duration: 640, easing: EASE_OUT });
      animation.onfinish = () => wave.remove();
    };

    const control = {
      onPointerEnter: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== "mouse") return;
        event.currentTarget.dataset.hover = "";
        illuminate();
      },
      onPointerLeave: (event: PointerEvent<HTMLElement>) => { delete event.currentTarget.dataset.hover; },
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (event.button === 0) pulse(event.currentTarget, event.clientX, event.clientY);
      },
      onFocus: (event: FocusEvent<HTMLElement>) => {
        if (event.currentTarget.matches(":focus-visible")) illuminate();
      },
      onBlur: (event: FocusEvent<HTMLElement>) => { delete event.currentTarget.dataset.pressed; },
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        if (!presses(event) || event.repeat) return;
        event.currentTarget.dataset.pressed = "";
        pulse(event.currentTarget);
      },
      onKeyUp: (event: KeyboardEvent<HTMLElement>) => {
        if (presses(event)) delete event.currentTarget.dataset.pressed;
      },
    };
    return { control, layers: { sheen, waves, chip, illuminate } };
  }, []);
}

export type Layers = ReturnType<typeof useSinapsis>["layers"];
