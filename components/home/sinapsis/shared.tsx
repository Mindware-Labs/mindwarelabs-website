"use client";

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
