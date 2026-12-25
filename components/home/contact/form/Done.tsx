import { useEffect, useLayoutEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { register } from "../../passage/stops";
import { Arrow } from "../../projects/controls/Arrow";
import { FlatMark } from "../sculpture/flat/Flat";
import surface from "../../projects/controls/control.module.css";
import heading from "../../section-title.module.css";
import styles from "./done.module.css";

type Props = { open: boolean; thanks: string; done: string; detail: string; again: string; onAgain: () => void };

/* La confirmación releva a la sección entera, en una capa que no cambia su
   altura: la marca, en `data-perch`, y el mensaje. Recibe el foco, así que un
   lector la anuncia al llegar. */
export function Done({ open, thanks, done, detail, again, onAgain }: Props) {
  const layer = useRef<HTMLDivElement>(null);
  const pair = useRef<HTMLDivElement>(null);

  /* En una columna se centra en lo que la persona está viendo. */
  useLayoutEffect(() => {
    if (!open) return;
    const from = window.innerHeight / 2 - layer.current!.getBoundingClientRect().top - pair.current!.offsetHeight / 2;
    layer.current!.style.setProperty("--from", `${Math.max(0, from)}px`);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pair.current!.querySelector("h2")!.focus({ preventScroll: true });
    pair.current!.scrollIntoView({ block: "nearest", behavior: still ? "instant" : "smooth" });
  }, [open]);

  /* Al volver a la sección, la confirmación puede quedar más abajo. */
  useEffect(() => {
    if (!open) return;
    return register("#contact", { arrive: () => pair.current!.scrollIntoView({ block: "nearest", behavior: "instant" }) });
  }, [open]);

  return (
    <div ref={layer} className={styles.done} data-open={open ? "" : undefined} inert={!open}>
      <div ref={pair} className={styles.pair}>
        <div data-perch="" aria-hidden="true" className={styles.perch}><FlatMark /></div>
        <div className={styles.message}>
          <h2 tabIndex={-1} className={`${heading.title} ${styles.title}`}>
            <span>{thanks}</span> <em>{done}</em>
          </h2>
          <p>{detail}</p>
          <Button className={`${surface.control} ${styles.again}`} onClick={onAgain}>
            {again}<span className={styles.arrow}><Arrow /></span>
          </Button>
        </div>
      </div>
    </div>
  );
}
