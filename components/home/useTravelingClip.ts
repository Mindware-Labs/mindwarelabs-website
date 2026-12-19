"use client";

import { type RefObject, useCallback, useEffect, useMemo, useRef } from "react";

/* Motor de los indicadores de navegación: una capa a todo el ancho que se
   recorta con `clip-path` para enseñar solo una opción, y que viaja entre
   opciones animando ese recorte.

   - Aparece en su sitio (no viaja desde la última posición) y se asienta
     creciendo unos píxeles.
   - Viaja con el borde delantero adelantado: estira hacia el destino y el
     borde trasero la alcanza. La duración crece con la distancia.
   - Un cambio a mitad de recorrido parte del valor en curso.
   - Con movimiento reducido no viaja ni se asienta: cambia al instante.

   La capa y las opciones deben compartir el mismo `offsetParent`, y la capa
   ocuparlo entero (`position: absolute; inset: 0`). */

type Inset = { top: number; right: number; bottom: number; left: number };

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

const toClip = ({ top, right, bottom, left }: Inset) =>
  `inset(${top}px ${right}px ${bottom}px ${left}px round 999px)`;

/* `getComputedStyle` devuelve el valor animado en curso. */
function parseClip(value: string): Inset | null {
  const match = value.match(/inset\(([^)]*?)(?:\s+round[^)]*)?\)/);
  if (!match) return null;
  const nums = match[1].trim().split(/\s+/).map((n) => Number.parseFloat(n));
  if (nums.length === 0 || nums.some(Number.isNaN)) return null;
  const [top, right = top, bottom = top, left = right] = nums;
  return { top, right, bottom, left };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Options = {
  layerRef: RefObject<HTMLElement | null>;
  itemRefs: RefObject<(HTMLElement | null)[]>;
  /* Alto de la píldora en em del texto, centrada en la opción. Sin valor,
     ocupa el alto completo de la opción. */
  pillEm?: number;
  /* Crecimiento al aparecer, en píxeles por lado. */
  settlePx?: number;
};

export function useTravelingClip({ layerRef, itemRefs, pillEm, settlePx = 3 }: Options) {
  const visibleRef = useRef(false);
  const indexRef = useRef<number | null>(null);
  const animationRef = useRef<Animation | null>(null);
  const reducedRef = useRef(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedRef.current = query.matches;
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const targetInset = useCallback(
    (index: number): Inset | null => {
      const layer = layerRef.current;
      const item = itemRefs.current?.[index];
      if (!layer || !item) return null;
      const width = layer.offsetWidth;
      const height = layer.offsetHeight;
      const left = item.offsetLeft;
      const right = width - (item.offsetLeft + item.offsetWidth);
      let top = item.offsetTop;
      let pill = item.offsetHeight;
      if (pillEm) {
        const fontSize = Number.parseFloat(getComputedStyle(item).fontSize);
        pill = Math.min(item.offsetHeight, Math.round(fontSize * pillEm));
        top = item.offsetTop + (item.offsetHeight - pill) / 2;
      }
      return { top, right, bottom: height - top - pill, left };
    },
    [layerRef, itemRefs, pillEm],
  );

  const move = useCallback(
    (index: number, { instant = false }: { instant?: boolean } = {}) => {
      const el = layerRef.current;
      const to = targetInset(index);
      if (!el || !to) return;
      /* Ya va hacia ahí: no reiniciar el viaje. */
      if (!instant && visibleRef.current && indexRef.current === index) return;

      const wasVisible = visibleRef.current;
      const from = wasVisible ? parseClip(getComputedStyle(el).clipPath) : null;
      animationRef.current?.cancel();
      animationRef.current = null;
      el.style.clipPath = toClip(to);
      indexRef.current = index;
      visibleRef.current = true;
      el.dataset.visible = "";

      if (instant || reducedRef.current) return;

      if (!wasVisible || !from) {
        const small: Inset = {
          top: to.top + settlePx,
          right: to.right + settlePx,
          bottom: to.bottom + settlePx,
          left: to.left + settlePx,
        };
        animationRef.current = el.animate(
          [{ clipPath: toClip(small) }, { clipPath: toClip(to) }],
          { duration: 220, easing: EASE_OUT },
        );
        return;
      }

      const distance = Math.abs(to.left - from.left);
      if (distance < 0.5 && Math.abs(to.right - from.right) < 0.5) return;
      const movingRight = to.left > from.left;
      const lead = 0.82;
      const trail = 0.38;
      const mid: Inset = {
        top: to.top,
        bottom: to.bottom,
        left: lerp(from.left, to.left, movingRight ? trail : lead),
        right: lerp(from.right, to.right, movingRight ? lead : trail),
      };
      animationRef.current = el.animate(
        [
          { clipPath: toClip(from) },
          { clipPath: toClip(mid), offset: 0.45 },
          { clipPath: toClip(to) },
        ],
        { duration: 220 + Math.min(distance, 320) * 0.25, easing: EASE_OUT },
      );
    },
    [layerRef, targetInset, settlePx],
  );

  const hide = useCallback(() => {
    const el = layerRef.current;
    if (!el || !visibleRef.current) return;
    visibleRef.current = false;
    delete el.dataset.visible;
  }, [layerRef]);

  /* Recoloca sin animar (cambios de tamaño, carga de fuentes). */
  const sync = useCallback(() => {
    if (visibleRef.current && indexRef.current !== null) {
      move(indexRef.current, { instant: true });
    }
  }, [move]);

  return useMemo(() => ({ move, hide, sync }), [move, hide, sync]);
}
