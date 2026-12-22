"use client";

import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import styles from "./projects.module.css";

type Props = {
  title: string;
  kind: string;
  alt: string;
  picture: ReactNode;
  /* La imagen que crece hacia la ficha, o vuelve de ella. */
  morphing: boolean;
  buttonRef: Ref<HTMLButtonElement>;
  onOpen: () => void;
};

/* La imagen se revela una sola vez, cuando entra en pantalla. */
export function ProjectCard({ title, kind, alt, picture, morphing, buttonRef, onOpen }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const [reveal, setReveal] = useState<"waiting" | "playing" | "done">("waiting");

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setReveal("playing");
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <li className={styles.card}>
      <div
        ref={frame}
        role="img"
        aria-label={alt}
        data-reveal={reveal}
        className={styles.picture}
        style={{ viewTransitionName: morphing ? "project-picture" : undefined }}
        onAnimationEnd={(event) => { if (event.target === event.currentTarget) setReveal("done"); }}
      >
        <div className={styles.zoom}>{picture}</div>
      </div>
      <h3><button ref={buttonRef} type="button" aria-haspopup="dialog" onClick={onOpen}>{title}</button></h3>
      <p>{kind}</p>
    </li>
  );
}
