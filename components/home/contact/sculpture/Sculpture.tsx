"use client";

import { useEffect, useRef } from "react";
import { calm } from "../../calm";
import { register } from "../../passage/stops";
import { useChannel } from "../channel";
import { FlatFibers } from "./flat/Flat";
import type { Scene } from "./scene";
import styles from "./sculpture.module.css";

/* El hueco de la escultura. El dibujo se descarga al acercarse. Sin WebGL 2, o
   con colores forzados, `data-flat` deja en su lugar un dibujo de puntos. */
export function Sculpture() {
  const slot = useRef<HTMLDivElement>(null);
  const channel = useChannel();

  useEffect(() => {
    const root = slot.current!.closest<HTMLElement>("[data-contact]")!;
    const leaving = new AbortController();
    const { signal } = leaving;
    let scene: Scene | null = null;

    const flatten = () => {
      if (signal.aborted) return;
      root.dataset.flat = "";
      scene?.dispose();
      scene = null;
    };
    const load = () => Promise.all([import("./scene"), calm(signal)]).then(([{ Scene }]) => {
      if (signal.aborted) return;
      scene = new Scene(root, channel, flatten);
      scene.fit();
    }).catch(flatten);

    /* Una sola vez: al acercarse, o al señalar un enlace que lleva aquí. */
    let asked = window.matchMedia("(forced-colors: active)").matches;
    const ask = () => {
      if (asked) return;
      asked = true;
      near.disconnect();
      void load();
    };
    const forget = register("#contact", { approach: ask });
    const near = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) ask();
    }, { rootMargin: "60% 0px" });
    /* La confirmación entra o sale: la escultura cambia de sitio. */
    const swaps = new MutationObserver(() => scene?.fit());
    swaps.observe(root.querySelector("[data-stage]")!, { attributeFilter: ["data-stage"] });
    if (asked) flatten();
    else near.observe(root);

    const quiet = channel.listen((next, before) => scene?.follow(next, before));
    root.addEventListener("pointermove", ({ clientX, clientY }) => scene?.touch(clientX, clientY), { passive: true, signal });
    return () => {
      leaving.abort();
      near.disconnect();
      forget();
      swaps.disconnect();
      quiet();
      scene?.dispose();
      delete root.dataset.flat;
    };
  }, [channel]);

  return (
    <div ref={slot} aria-hidden="true" data-sculpture="" className={styles.slot}>
      <FlatFibers />
    </div>
  );
}
