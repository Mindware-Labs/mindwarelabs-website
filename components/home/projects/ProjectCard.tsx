"use client";

import { ArrowUpRight } from "lucide-react";
import { type ReactNode, type Ref } from "react";
import { Button } from "@/components/ui/button";
import styles from "./projects.module.css";

type Props = {
  title: string;
  kind: string;
  alt: string;
  picture: ReactNode;
  morphing: boolean;
  buttonRef: Ref<HTMLButtonElement>;
  onOpen: (animate: boolean) => void;
};

/* El botón cubre la tarjeta. Solo se mueven las capas que hay debajo. */
export function ProjectCard({ title, kind, alt, picture, morphing, buttonRef, onOpen }: Props) {
  return (
    <li
      className={styles.card}
      onFocus={(event) => { delete event.currentTarget.dataset.entry; }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) delete event.currentTarget.dataset.entry;
      }}
    >
      <div className={styles.surface}>
        <div
          role="img"
          aria-label={alt}
          className={styles.picture}
          style={{ viewTransitionName: morphing ? "project-picture" : undefined }}
        >
          <div className={styles.zoom}>{picture}</div>
        </div>
        <div className={styles.caption}>
          <div>
            <h3>
              <Button ref={buttonRef} aria-haspopup="dialog" onClick={(event) => onOpen(event.detail > 0)}>
                {title}
              </Button>
            </h3>
            <p>{kind}</p>
          </div>
          <span className={styles.arrow} aria-hidden="true">
            <ArrowUpRight strokeWidth={1.8} />
            <ArrowUpRight strokeWidth={1.8} />
          </span>
        </div>
      </div>
    </li>
  );
}
