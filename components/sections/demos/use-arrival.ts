import { type RefObject, useEffect, useEffectEvent } from "react";

/* Una escena que se cuenta sola la primera vez que se ve. `before` prepara el
   estado inicial fuera de pantalla: sin JavaScript queda el resultado. */
export function useArrival(ref: RefObject<HTMLElement | null>, before: () => void, after: () => void) {
  const onBefore = useEffectEvent(before);
  const onAfter = useEffectEvent(after);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0, waiting = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !waiting) {
        waiting = true;
        onBefore();
      } else if (waiting && entry.intersectionRatio >= 0.6) {
        observer.disconnect();
        timer = window.setTimeout(onAfter, 900);
      }
    }, { threshold: [0, 0.6] });
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [ref]);
}
