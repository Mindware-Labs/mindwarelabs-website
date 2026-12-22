"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Blinds } from "../variants/Blinds";
import { Gallery } from "../variants/Gallery";
import { Tour } from "../variants/Tour";
import "./picker.css";

const variants = [
  { name: "Recorrido", Variant: Tour },
  { name: "Persianas", Variant: Blinds },
  { name: "Galería", Variant: Gallery },
];

/* Muestra una maqueta a la vez. Teclas 1 a 3 y flechas para cambiar, R para
   repetir la entrada. */
export function Harness({ initial }: { initial: number }) {
  const [active, setActive] = useState(initial);
  const [run, setRun] = useState(0);
  const picker = useRef<HTMLElement>(null);
  const highlight = useRef<HTMLSpanElement>(null);
  const { Variant } = variants[active];

  const select = useCallback((index: number) => {
    setActive(index);
    setRun((value) => value + 1);
    const url = new URL(window.location.href);
    url.searchParams.set("v", String(index + 1));
    window.history.replaceState(null, "", url);
    requestAnimationFrame(() => document.getElementById("proyectos")?.scrollIntoView({ behavior: "instant" }));
  }, []);

  useLayoutEffect(() => {
    const move = () => {
      const item = picker.current?.querySelector<HTMLElement>("[data-active]");
      if (!item || !highlight.current) return;
      highlight.current.style.width = `${item.offsetWidth}px`;
      highlight.current.style.transform = `translateX(${item.offsetLeft}px)`;
    };
    move();
    window.addEventListener("resize", move);
    return () => window.removeEventListener("resize", move);
  }, [active]);

  useEffect(() => {
    const request = requestAnimationFrame(() => picker.current?.setAttribute("data-ready", ""));
    return () => cancelAnimationFrame(request);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable) return;
      if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector("dialog[open]")) return;
      const number = Number.parseInt(event.key, 10);
      if (number >= 1 && number <= variants.length) select(number - 1);
      else if (event.key === "ArrowRight") select((active + 1) % variants.length);
      else if (event.key === "ArrowLeft") select((active - 1 + variants.length) % variants.length);
      else if (event.key.toLowerCase() === "r") select(active);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, select]);

  return (
    <>
      <Variant key={run} />
      <nav ref={picker} className="proto-picker" aria-label="Maquetas">
        <span ref={highlight} className="proto-picker-highlight" aria-hidden="true" />
        {variants.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            className="proto-picker-item"
            data-active={index === active ? "" : undefined}
            aria-current={index === active ? "true" : undefined}
            onClick={() => select(index)}
          >
            {name}
          </button>
        ))}
        <span className="proto-picker-divider" aria-hidden="true" />
        <button type="button" className="proto-picker-item proto-picker-replay" aria-label="Repetir animación (R)" onClick={() => select(active)}>↻</button>
      </nav>
    </>
  );
}
