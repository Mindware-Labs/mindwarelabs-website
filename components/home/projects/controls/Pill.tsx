import type { ComponentProps, ReactNode } from "react";
import surface from "./control.module.css";
import styles from "./pill.module.css";

type Props = ComponentProps<"a"> & {
  /* Completa la etiqueta para lectores de pantalla. */
  hint: string;
  /* Pieza que va sobre la tinta. */
  chip?: ReactNode;
};

/* La etiqueta se repite en blanco dentro de la tinta. Al avanzar, el color
   cambia justo en su borde. */
export function Pill({ children, className, hint, chip, ...link }: Props) {
  return (
    <a {...link} className={[surface.control, styles.pill, className].filter(Boolean).join(" ")}>
      <span className={`${surface.plate} ${styles.face}`}>
        {children}
        <span className="sr-only"> {hint}</span>
        <span className={`${surface.ink} ${styles.ink}`} aria-hidden="true">{children}</span>
        {chip}
      </span>
    </a>
  );
}
