import { calm } from "../../../scripts/calm";
import { register } from "../../../scripts/passage/stops";
import type { Channel } from "../channel";
import type { Scene } from "./scene";

/* La escultura se descarga al acercarse. Sin WebGL 2, o con colores forzados,
   `data-flat` deja en su lugar un dibujo de puntos. */
export function mountSculpture(root: HTMLElement, channel: Channel) {
  let scene: Scene | null = null;

  const flatten = () => {
    root.dataset.flat = "";
    scene?.dispose();
    scene = null;
  };
  const load = () => Promise.all([import("./scene"), calm()]).then(([{ Scene }]) => {
    scene = new Scene(root, channel, flatten);
    scene.fit();
  }).catch(flatten);

  if (window.matchMedia("(forced-colors: active)").matches) return flatten();

  /* Una sola vez: al acercarse, o al señalar un enlace que lleva aquí. */
  let asked = false;
  const ask = () => {
    if (asked) return;
    asked = true;
    near.disconnect();
    void load();
  };
  const near = new IntersectionObserver((entries) => {
    if (entries.some(({ isIntersecting }) => isIntersecting)) ask();
  }, { rootMargin: "100% 0px" });
  near.observe(root);
  register("#contact", { approach: ask });

  /* La confirmación entra o sale: la escultura cambia de sitio. */
  new MutationObserver(() => scene?.fit()).observe(root.querySelector("[data-stage]")!, { attributeFilter: ["data-stage"] });
  channel.listen((next, before) => scene?.follow(next, before));
  /* Con el dedo no: cada desplazamiento la pondría a dibujar. */
  root.addEventListener("pointermove", ({ clientX, clientY, pointerType }) => {
    if (pointerType === "mouse") scene?.touch(clientX, clientY);
  }, { passive: true });
}
