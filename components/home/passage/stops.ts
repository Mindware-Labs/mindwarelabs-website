/* Lo que una sección hace cuando se llega a ella sin recorrer la página.
   `approach`: alguien señala o enfoca su enlace. Puede adelantar su carga.
   `arrive`: la página ya está en su sitio y todavía no se ve. Es el momento de
   quedar en su estado final, sin recorridos. */
export type Stop = { approach?: () => void; arrive?: () => void };

const stops = new Map<Stop, string>();

/* Devuelve cómo darse de baja, para un `useEffect`. */
export function register(hash: string, stop: Stop) {
  stops.set(stop, hash);
  return () => { stops.delete(stop); };
}

export function tell(hash: string, moment: keyof Stop) {
  for (const [stop, own] of stops) if (own === hash) stop[moment]?.();
}

/* Aplica un cambio sin sus transiciones: la lectura obliga al navegador a darlo
   por hecho antes de devolverlas. Ver `passage.css`. */
export function atOnce(root: HTMLElement, change: () => void) {
  root.dataset.settling = "";
  change();
  void root.offsetWidth;
  delete root.dataset.settling;
}
