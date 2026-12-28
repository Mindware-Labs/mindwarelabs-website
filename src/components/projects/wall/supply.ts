import { register } from "../../../scripts/passage/stops";
import { supplyAround } from "./turn";

type Connection = { saveData?: boolean; effectiveType?: string };

/* Con ahorro de datos o una red lenta solo se piden las capturas vecinas. */
const frugal = () => {
  const { connection } = navigator as Navigator & { connection?: Connection };
  return Boolean(connection?.saveData) || !(connection?.effectiveType ?? "4g").includes("4g");
};

/* Las capturas se piden según se acerca el muro, para no competir con la portada:

   - la que está delante, cuando la portada ya ha cargado;
   - sus vecinas, en cuanto alguien se desplaza;
   - las demás y la onda de las pantallas en reposo, al asomar el muro o al
     señalar un enlace que lleva a él.

   En la lista del teléfono, las que faltan las pide el navegador al acercarse a
   cada una, también con ahorro de datos.

   Mover el puntero sobre la portada no descarga nada: no dice adónde se va. */
export function mountSupply(root: HTMLElement, list: MediaQueryList) {
  if (root.dataset.near !== undefined) return;
  const active = () => root.querySelector<HTMLElement>("[data-panel][data-active]")!;

  const front = () => { active().dataset.near = ""; };
  const around = () => supplyAround(root, Number(active().dataset.panel));
  const all = () => {
    around();
    root.dataset[frugal() && !list.matches ? "wave" : "near"] = "";
  };

  if (document.readyState === "complete") front();
  else window.addEventListener("load", front, { once: true });
  window.addEventListener("scroll", around, { once: true, passive: true });
  /* Sin el margen, tocar el borde de la ventana ya contaría como verse. */
  const arrival = new IntersectionObserver(([{ isIntersecting }]) => {
    if (!isIntersecting) return;
    arrival.disconnect();
    all();
  }, { rootMargin: "-1px 0px" });
  arrival.observe(root);
  register("#projects", { approach: all, arrive: all });
}
