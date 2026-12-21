"use client";

import type { KeyboardEvent } from "react";
import { useLang } from "@/components/LangProvider";
import { MobileNavigation } from "@/components/home/MobileNavigation";
import { NAV_SECTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";
import nav from "../navigation.module.css";

/* Piezas comunes de Sinapsis. Ninguna opción tiene destino: las opciones de
   navegación se seleccionan y el CTA solo responde. */

export function useSinapsisCopy() {
  const { t } = useLang();
  return {
    navLabel: t.nav.label,
    cta: t.hero.cta,
    option: (index: number) => t.nav.sections[NAV_SECTIONS[index]],
  };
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

/* Menú móvil: el de la cabecera, con las opciones seleccionables. Sinapsis
   añade sus clases a la lista y a los botones (nodos sobre una fibra). */
export function SinapsisMobileNavigation({
  selected,
  onSelect,
  listClassName,
  optionClassName,
}: {
  selected: number;
  onSelect: (index: number) => void;
  listClassName?: string;
  optionClassName?: string;
}) {
  const { option } = useSinapsisCopy();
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
              {option(index)}
            </button>
          </li>
        ))}
      </ul>
    </MobileNavigation>
  );
}
