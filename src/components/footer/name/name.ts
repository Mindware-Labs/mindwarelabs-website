import { calm } from "../../../scripts/calm";
import { opensAside } from "../../../scripts/travel";
import type { Scene } from "./scene";

/* Talla el nombre al acercarse y acerca la lámpara al puntero. `top` es el enlace
   que vuelve al principio: al pulsarlo, la lámpara se retira. */
export function mountName(footer: HTMLElement, top: HTMLElement) {
  const name = footer.querySelector<HTMLElement>("[data-name]")!;
  let scene: Scene | null = null;

  const flatten = () => {
    name.dataset.flat = "";
    scene?.dispose();
    scene = null;
  };
  if (window.matchMedia("(forced-colors: active)").matches) return flatten();

  const near = new IntersectionObserver((entries) => {
    if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
    near.disconnect();
    Promise.all([import("./scene"), calm()]).then(([{ Scene }]) => { scene = new Scene(name, flatten); }).catch(flatten);
  }, { rootMargin: "60% 0px" });
  near.observe(name);

  const follow = ({ clientX, clientY }: PointerEvent) => scene?.follow(clientX, clientY);
  const leave = ({ type, pointerType }: PointerEvent) => scene?.leave(type === "pointerleave" && pointerType === "touch");
  for (const type of ["pointerdown", "pointermove"] as const) footer.addEventListener(type, follow, { passive: true });
  for (const type of ["pointerleave", "pointercancel"] as const) footer.addEventListener(type, leave);
  top.addEventListener("click", (event) => { if (!opensAside(event)) scene?.snuff(); });
}
