"use client";

import { type KeyboardEvent, type ReactNode, type RefObject, useCallback, useEffect, useRef } from "react";
import { MessageSquare } from "lucide-react";
import { useLang } from "@/components/LangProvider";
import { MobileNavigation } from "@/components/home/MobileNavigation";
import { NAV_SECTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";
import nav from "../fondo/navigation.module.css";
import lab from "./lab.module.css";

/* Piezas comunes del laboratorio de botones. Ninguna opción tiene destino:
   las opciones de navegación se seleccionan y el CTA solo responde. */

const REDUCED = "(prefers-reduced-motion: reduce)";

export function useLabCopy() {
  const { t } = useLang();
  return {
    navLabel: t.nav.label,
    cta: t.hero.cta,
    option: (index: number) => t.nav.sections[NAV_SECTIONS[index]],
  };
}

/* Preferencia de movimiento reducido leída en los manejadores, sin render. */
export function useReducedMotion() {
  const reduced = useRef(false);
  useEffect(() => {
    const query = window.matchMedia(REDUCED);
    const update = () => {
      reduced.current = query.matches;
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/* Lleva un elemento hacia un punto con un amortiguado exponencial por tiempo
   (igual a 60 o 120 Hz). Escribe solo `translate`, que no provoca maquetación.
   Con movimiento reducido salta al destino. */
class Follower {
  private target = { x: 0, y: 0 };
  private current = { x: 0, y: 0 };
  private frame = 0;
  private last = 0;
  private query = window.matchMedia(REDUCED);

  constructor(
    private ref: RefObject<HTMLElement | null>,
    private rate: number,
  ) {}

  set(x: number, y: number, instant = false) {
    this.target = { x, y };
    if (instant || this.query.matches) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.current = { x, y };
      this.write();
      return;
    }
    if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private tick = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const k = 1 - Math.exp(-this.rate * dt);
    const { current: c, target: t } = this;
    c.x += (t.x - c.x) * k;
    c.y += (t.y - c.y) * k;
    if (Math.abs(t.x - c.x) < 0.05 && Math.abs(t.y - c.y) < 0.05) {
      this.current = { ...t };
      this.write();
      this.frame = 0;
      return;
    }
    this.write();
    this.frame = requestAnimationFrame(this.tick);
  };

  private write() {
    const el = this.ref.current;
    if (el) el.style.translate = `${this.current.x.toFixed(2)}px ${this.current.y.toFixed(2)}px`;
  }
}

export function useFollower(ref: RefObject<HTMLElement | null>, rate = 14) {
  const follower = useRef<Follower | null>(null);
  useEffect(() => {
    const instance = new Follower(ref, rate);
    follower.current = instance;
    return () => instance.stop();
  }, [ref, rate]);
  return useCallback((x: number, y: number, instant = false) => {
    follower.current?.set(x, y, instant);
  }, []);
}

/* Enter activa el botón sin pasar por `:active`. Mientras la tecla está
   abajo, `data-pressed` reproduce la pulsación del CSS. */
export function keyboardPress() {
  return {
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
        event.currentTarget.dataset.pressed = "";
      }
    },
    onKeyUp: (event: KeyboardEvent<HTMLButtonElement>) => {
      delete event.currentTarget.dataset.pressed;
    },
  };
}

export function releasePress(button: HTMLButtonElement) {
  delete button.dataset.pressed;
}

/* Etiqueta e icono del CTA, iguales en las tres opciones. */
export function CtaFace({ label }: { label: string }) {
  return (
    <>
      <span className={lab.label}>{label}</span>
      <span className={lab.chip} aria-hidden="true">
        <MessageSquare strokeWidth={1.65} />
      </span>
    </>
  );
}

/* Menú móvil común: el de /fondo, con las opciones seleccionables. Cada
   opción puede añadir sus clases a la lista y a los botones. */
export function LabMobileNavigation({
  selected,
  onSelect,
  listClassName,
  optionClassName,
  renderLabel,
}: {
  selected: number;
  onSelect: (index: number) => void;
  listClassName?: string;
  optionClassName?: string;
  renderLabel?: (label: string) => ReactNode;
}) {
  const { option } = useLabCopy();
  return (
    <MobileNavigation toggleClassName={nav.mobileToggle}>
      <ul className={cn(nav.mobile, listClassName)}>
        {NAV_SECTIONS.map((section, index) => (
          <li key={section}>
            <button
              type="button"
              className={cn(nav.mobileOption, optionClassName)}
              aria-pressed={selected === index}
              onClick={() => onSelect(index)}
            >
              {renderLabel ? renderLabel(option(index)) : option(index)}
            </button>
          </li>
        ))}
      </ul>
    </MobileNavigation>
  );
}
