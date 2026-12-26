import { type RefObject, useEffect, useState } from "react";

/* El panel del teléfono. Se cierra con Escape, al tocar fuera o al pasar al
   ancho de escritorio. */
export function useMenu(nav: RefObject<HTMLElement | null>, toggle: RefObject<HTMLElement | null>) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const ended = new AbortController();
    const { signal } = ended;
    const close = () => setOpen(false);
    window.matchMedia("(width >= 48rem)").addEventListener("change", close, { signal });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close();
      toggle.current?.focus();
    }, { signal });
    document.addEventListener("pointerdown", ({ target }) => {
      if (!nav.current?.contains(target as Node)) close();
    }, { signal });
    return () => ended.abort();
  }, [open, nav, toggle]);

  return [open, setOpen] as const;
}
