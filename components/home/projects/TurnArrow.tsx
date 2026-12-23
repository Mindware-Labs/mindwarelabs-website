import { Button } from "@/components/ui/button";
import styles from "./turn.module.css";

type Props = { label: string; className: string } & (
  | { turn: -1 | 1 }
  | { href: string; rel: "prev" | "next" }
);

/* El muro gira con botones y la cabecera navega con enlaces nativos. */
export function TurnArrow(props: Props) {
  const arrow = "M4 12h18m-7-7 7 7-7 7";
  const face = (
    <>
      <span className={styles.pulse} data-pulse="" aria-hidden="true" />
      <span className={styles.disc} aria-hidden="true">
        <svg viewBox="0 0 26 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <g>
            <path d={arrow} />
            <path d={arrow} transform="translate(-26)" />
          </g>
        </svg>
      </span>
    </>
  );
  const control = { "aria-label": props.label, className: `${styles.arrow} ${props.className}` };
  return "turn" in props
    ? <Button {...control} data-turn={props.turn}>{face}</Button>
    : <a {...control} href={props.href} rel={props.rel}>{face}</a>;
}
