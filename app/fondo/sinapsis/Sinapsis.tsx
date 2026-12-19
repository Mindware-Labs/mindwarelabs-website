"use client";

import { type CSSProperties, type Ref, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import hero from "@/components/home/hero.module.css";
import { NAV_SECTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { keyboardPress, releasePress, SinapsisMobileNavigation, useSinapsisCopy } from "./shared";
import base from "./base.module.css";
import styles from "./sinapsis.module.css";

/* Sinapsis. La barra y el botón hablan el idioma del cerebro: nodos, una
   fibra que los une e impulsos que viajan por ella.

   Barra
   - Al cargar, la fibra se dibuja de izquierda a derecha, los nodos aparecen
     a su paso y el nodo activo se dispara.
   - Al señalar otra opción, la ruta entre el nodo activo y el señalado se
     ilumina, creciendo desde el activo: anticipa adónde irá el impulso.
   - Al elegirla, un impulso recorre esa ruta y dispara el nodo de destino.
     Un clic a mitad de viaje parte de donde va el impulso.
   - La opción elegida se asienta en una placa anclada en su nodo; la placa
     se carga cuando llega el impulso y se suelta en la opción anterior.
   - El texto se carga como los nodos: al señalarlo, la tinta entra desde el
     lado del nodo activo; al elegirlo, el morado entra cuando llega el
     impulso y sale de la opción anterior en el sentido del viaje.

   Botón
   - Al cargar (una vez) y al entrar el puntero o el foco, un impulso
     recorre el perímetro a velocidad constante.
   - Al pulsar, una onda se abre desde el punto tocado (o desde el centro con
     teclado) y el recuadro del icono se dispara.

   Con movimiento reducido no hay entrada, viajes ni ondas: cambian el color,
   el nodo y la ruta, al instante. */

const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Reinicia la animación de disparo aunque ya estuviera marcada. */
function fire(el: HTMLElement | null | undefined) {
  if (!el || prefersReduced()) return;
  delete el.dataset.fire;
  void el.offsetWidth;
  el.dataset.fire = "";
}

const middle = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2;

export function SinapsisNav() {
  const { navLabel, option } = useSinapsisCopy();
  const labels = NAV_SECTIONS.map((_, index) => option(index));
  const [selected, setSelected] = useState(0);
  const navRef = useRef<HTMLElement>(null);
  const pathRef = useRef<HTMLSpanElement>(null);
  const impulseRef = useRef<HTMLSpanElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const inkRefs = useRef<(HTMLSpanElement | null)[]>([]);

  /* Al terminar de dibujarse la fibra, el nodo activo se dispara. */
  useEffect(() => {
    const timer = window.setTimeout(() => fire(optionRefs.current[0]), 820);
    return () => window.clearTimeout(timer);
  }, []);

  const hidePath = () => {
    if (navRef.current) delete navRef.current.dataset.path;
  };

  /* Ruta desde el nodo activo hasta `index`. La escala con signo hace que
     siempre crezca desde el nodo activo, hacia la izquierda o la derecha. */
  const showPath = (index: number) => {
    const nav = navRef.current;
    const path = pathRef.current;
    const from = optionRefs.current[selected];
    const to = optionRefs.current[index];
    if (!nav || !path || !from || !to || index === selected) {
      hidePath();
      return;
    }
    const x0 = middle(from);
    const scale = (middle(to) - x0) / nav.clientWidth;
    path.style.translate = `${x0}px 0`;
    if (nav.dataset.path === undefined) {
      nav.dataset.instant = "";
      path.style.scale = "0 1";
      void path.offsetWidth;
      delete nav.dataset.instant;
    }
    path.style.scale = `${scale} 1`;
    nav.dataset.path = "";
  };

  /* El impulso sale del nodo activo, o de donde vaya si ya viajaba.
     Devuelve la duración del viaje. */
  const transmit = (from: number, to: number) => {
    const impulse = impulseRef.current;
    const start = optionRefs.current[from];
    const end = optionRefs.current[to];
    if (!impulse || !start || !end) return 0;
    const half = impulse.offsetWidth / 2;
    const travelling = impulse.getAnimations().some((a) => a.playState === "running");
    const x0 = travelling
      ? Number.parseFloat(getComputedStyle(impulse).translate) || middle(start) - half
      : middle(start) - half;
    const x1 = middle(end) - half;
    const distance = Math.abs(x1 - x0);
    const duration = Math.min(300 + distance * 0.8, 680);
    impulse.getAnimations().forEach((a) => a.cancel());
    impulse.style.scale = x1 < x0 ? "-1 1" : "1 1";
    const travel = impulse.animate(
      [
        { translate: `${x0}px 0`, opacity: travelling ? 1 : 0 },
        { opacity: 1, offset: 0.14 },
        { opacity: 1, offset: 0.84 },
        { translate: `${x1}px 0`, opacity: 0 },
      ],
      { duration, easing: EASE_IN_OUT },
    );
    travel.onfinish = () => fire(end);
    return duration;
  };

  /* El morado sale de la opción anterior en el sentido del viaje y entra en
     la nueva desde el lado por el que llega el impulso, poco antes de que
     llegue. Cada barrido parte de donde esté, así que un clic rápido no
     produce destellos. */
  const sweep = (from: number, to: number, travel: number) => {
    const leaving = inkRefs.current[from];
    const arriving = inkRefs.current[to];
    if (!leaving || !arriving) return;
    const rightwards = to > from;
    const current = (el: HTMLElement) => getComputedStyle(el).clipPath;
    const leaveFrom = current(leaving);
    const arriveFrom = arriving.getAnimations().length ? current(arriving) : null;
    [leaving, arriving].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    leaving.animate(
      [
        { clipPath: leaveFrom === "none" ? "inset(0 0 0 0)" : leaveFrom },
        { clipPath: rightwards ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" },
      ],
      { duration: 300, easing: EASE_OUT },
    );
    arriving.animate(
      [
        { clipPath: arriveFrom ?? (rightwards ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)") },
        { clipPath: "inset(0 0 0 0)" },
      ],
      { duration: 380, delay: travel * 0.62, easing: EASE_OUT, fill: "backwards" },
    );
  };

  /* La placa de la opción nueva se carga cuando el impulso lleva el 62 % del
     viaje, a la vez que su texto; la anterior se suelta al salir. */
  const select = (index: number) => {
    if (index === selected) return;
    hidePath();
    const target = optionRefs.current[index];
    let charge = 0;
    if (!prefersReduced()) {
      const travel = transmit(selected, index);
      sweep(selected, index, travel);
      charge = travel * 0.62;
    }
    target?.style.setProperty("--charge", `${Math.round(charge)}ms`);
    setSelected(index);
  };

  return (
    <>
      <nav
        ref={navRef}
        aria-label={navLabel}
        className={cn(base.navBase, styles.nav)}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") hidePath();
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) hidePath();
        }}
      >
        <span ref={pathRef} aria-hidden="true" className={styles.path} />
        <span ref={impulseRef} aria-hidden="true" className={styles.impulse} />
        <ul className={styles.track}>
          {NAV_SECTIONS.map((section, index) => (
            <li key={section}>
              <button
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                type="button"
                className={cn(base.optionBase, styles.option)}
                style={{ "--i": index } as CSSProperties}
                data-side={index === selected ? undefined : index > selected ? "right" : "left"}
                aria-pressed={selected === index}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") showPath(index);
                }}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) showPath(index);
                }}
                onClick={() => select(index)}
                onAnimationEnd={(event) => {
                  if (event.animationName.includes("fire")) delete event.currentTarget.dataset.fire;
                }}
              >
                <span className={styles.text}>
                  <span aria-hidden="true" className={styles.plate} />
                  {labels[index]}
                  <span aria-hidden="true" className={styles.hoverInk}>
                    {labels[index]}
                  </span>
                  <span
                    ref={(node) => {
                      inkRefs.current[index] = node;
                    }}
                    aria-hidden="true"
                    className={styles.ink}
                  >
                    {labels[index]}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <SinapsisMobileNavigation
        selected={selected}
        onSelect={setSelected}
        listClassName={styles.mobileList}
        optionClassName={styles.mobileOption}
      />
    </>
  );
}

/* Una vuelta del impulso por el perímetro. `pathLength = 100` hace que los
   trazos y el recorrido se midan en tantos por ciento del contorno, así que
   la velocidad es la misma en los lados largos y en las esquinas. */
/* Icono propio. Un globo de conversación abierto por abajo a la izquierda,
   cuya cola es un nodo suelto: la conversación nace de un nodo. Dentro, dos
   nodos unidos por una fibra: tú y nosotros, conectados. Trazo de 1,6 en
   una retícula de 24 con remates redondos. */
function SynapseChat({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={styles.icon}>
      <path className={styles.bubble} d="M5.25 13.45A8.1 6.5 0 1 1 8.6 16.14" />
      <circle className={styles.node} cx="4.75" cy="18.25" r="1.55" />
      <path className={styles.fiber} d="M9.2 10.4H15.6" pathLength={1} />
      <circle className={styles.node} cx="9.2" cy="10.4" r="1.6" />
      <circle className={styles.node} cx="15.6" cy="10.4" r="1.6" />
    </svg>
  );
}

/* Mientras el impulso recorre el borde, la conexión se rehace: late el
   nodo de la cola, la fibra se recoge en el nodo de la izquierda, que se
   carga, y vuelve a tenderse hasta disparar el de la derecha. La fibra
   nunca desaparece del todo. */
function signal(icon: SVGSVGElement | null) {
  if (!icon) return;
  const [tail, from, to] = icon.querySelectorAll("circle");
  const beat = (node: Element | undefined, delay: number) =>
    node?.animate([{ scale: 1 }, { scale: 1.55, offset: 0.32 }, { scale: 1 }], {
      duration: 560,
      delay,
      easing: EASE_OUT,
    });
  beat(tail, 120);
  icon.querySelector("path:nth-of-type(2)")?.animate(
    [
      { strokeDashoffset: 0, easing: "cubic-bezier(0.5, 0, 0.75, 0)" },
      { strokeDashoffset: 0.92, offset: 0.36, easing: EASE_OUT },
      { strokeDashoffset: 0 },
    ],
    { duration: 720, delay: 240 },
  );
  beat(from, 420);
  beat(to, 880);
}

function lap(
  head: SVGRectElement | null,
  tail: SVGRectElement | null,
  icon: SVGSVGElement | null = null,
) {
  if (!head || !tail || prefersReduced()) return;
  if (head.getAnimations().some((a) => a.playState === "running")) return;
  signal(icon);
  const timing = { duration: 1800, easing: EASE_IN_OUT };
  const keyframes = (from: number) => [
    { strokeDashoffset: `${from}`, opacity: 0 },
    { opacity: 1, offset: 0.1 },
    { opacity: 1, offset: 0.82 },
    { strokeDashoffset: `${from - 100}`, opacity: 0 },
  ];
  head.animate(keyframes(0), timing);
  tail.animate(keyframes(12), timing);
}

export function SinapsisCta() {
  const { cta } = useSinapsisCopy();
  const headRef = useRef<SVGRectElement>(null);
  const tailRef = useRef<SVGRectElement>(null);
  const wavesRef = useRef<HTMLSpanElement>(null);
  const chipRef = useRef<HTMLSpanElement>(null);
  const traceRef = useRef<SVGSVGElement>(null);
  const iconRef = useRef<SVGSVGElement>(null);

  /* La píldora cambia de alto con la tipografía fluida: el radio del
     contorno trazado sigue siempre la mitad del alto, para que el impulso
     recorra exactamente el borde. */
  useEffect(() => {
    const trace = traceRef.current;
    if (!trace) return;
    const observer = new ResizeObserver(([entry]) => {
      trace.style.setProperty("--r", `${entry.contentRect.height / 2 - 0.75}px`);
    });
    observer.observe(trace);
    return () => observer.disconnect();
  }, []);

  /* Vuelta de entrada, después de la entrada del texto del hero. */
  useEffect(() => {
    const timer = window.setTimeout(() => lap(headRef.current, tailRef.current, iconRef.current), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  /* Onda desde un punto en coordenadas de pantalla, o desde el centro. Su
     radio llega a la esquina más lejana. */
  const pulse = (button: HTMLButtonElement, clientX?: number, clientY?: number) => {
    fire(chipRef.current);
    const layer = wavesRef.current;
    if (!layer) return;
    const rect = button.getBoundingClientRect();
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
      : wave.animate(
          [
            { scale: 0.06, opacity: 1 },
            { scale: 1, opacity: 0 },
          ],
          { duration: 640, easing: EASE_OUT },
        );
    animation.onfinish = () => wave.remove();
  };

  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      className={cn(hero.cta, base.cta, styles.cta)}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") lap(headRef.current, tailRef.current, iconRef.current);
      }}
      onPointerDown={(event) => {
        if (event.button === 0) pulse(event.currentTarget, event.clientX, event.clientY);
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) lap(headRef.current, tailRef.current, iconRef.current);
      }}
      onBlur={(event) => releasePress(event.currentTarget)}
      {...keyboardPress()}
      onKeyDown={(event) => {
        if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
          event.currentTarget.dataset.pressed = "";
          pulse(event.currentTarget);
        }
      }}
    >
      <svg ref={traceRef} aria-hidden="true" className={styles.trace}>
        <rect className={styles.ring} />
        <rect ref={tailRef} className={styles.tail} pathLength={100} />
        <rect ref={headRef} className={styles.head} pathLength={100} />
      </svg>
      <span ref={wavesRef} aria-hidden="true" className={styles.waves} />
      <span className={base.label}>{cta}</span>
      <span
        ref={chipRef}
        aria-hidden="true"
        className={cn(base.chip, styles.chip)}
        onAnimationEnd={(event) => {
          delete event.currentTarget.dataset.fire;
        }}
      >
        <SynapseChat ref={iconRef} />
      </span>
    </Button>
  );
}
