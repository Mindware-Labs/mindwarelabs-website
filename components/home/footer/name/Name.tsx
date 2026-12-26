"use client";

import { useEffect, useRef } from "react";
import { calm } from "../../calm";
import { opensAside } from "../../travel";
import { labs, mindware, pathOf, PEN, TALL, type Word } from "./letters";
import styles from "./name.module.css";
import type { Scene } from "./scene";

const words: readonly (readonly [id: string, word: Word])[] = [["name-mindware", mindware], ["name-labs", labs]];
/* En el dibujo plano, la cara con luz es medio trazo corrido hacia abajo a la
   derecha: el surco se entiende sin calcularlo. */
const LIT = PEN * 0.36;

/* El nombre del estudio con las letras del logo. Llega dibujado como marca de
   agua y se talla al acercarse. Sin WebGL 2, o con colores forzados, `data-flat`
   deja el dibujo plano. */
export function Name() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const name = host.current!;
    const footer = name.closest<HTMLElement>("[data-footer]")!;
    const leaving = new AbortController();
    const { signal } = leaving;
    let scene: Scene | null = null;

    const flatten = () => {
      if (signal.aborted) return;
      name.dataset.flat = "";
      scene?.dispose();
      scene = null;
    };
    const near = new IntersectionObserver((entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      near.disconnect();
      Promise.all([import("./scene"), calm(signal)]).then(([{ Scene }]) => {
        if (!signal.aborted) scene = new Scene(name, flatten);
      }).catch(flatten);
    }, { rootMargin: "60% 0px" });
    if (window.matchMedia("(forced-colors: active)").matches) flatten();
    else near.observe(name);

    const follow = ({ clientX, clientY }: PointerEvent) => scene?.follow(clientX, clientY);
    const leave = ({ type, pointerType }: PointerEvent) => scene?.leave(type === "pointerleave" && pointerType === "touch");
    for (const type of ["pointerdown", "pointermove"] as const) footer.addEventListener(type, follow, { passive: true, signal });
    for (const type of ["pointerleave", "pointercancel"] as const) footer.addEventListener(type, leave, { signal });
    footer.querySelector<HTMLElement>("[data-top]")?.addEventListener("click", (event) => {
      if (!opensAside(event)) scene?.snuff();
    }, { signal });
    return () => {
      leaving.abort();
      near.disconnect();
      scene?.dispose();
      delete name.dataset.flat;
    };
  }, []);

  return (
    <div ref={host} aria-hidden="true" className={styles.name}>
      {words.map(([id, word]) => (
        <svg key={id} viewBox={`0 0 ${word.width} ${TALL}`} fill="none" stroke="currentColor" strokeWidth={2 * PEN} strokeLinecap="round" strokeLinejoin="round">
          <path id={id} d={pathOf(word)} />
          <use href={`#${id}`} x={LIT} y={LIT} strokeWidth={PEN} className={styles.lit} />
        </svg>
      ))}
    </div>
  );
}
