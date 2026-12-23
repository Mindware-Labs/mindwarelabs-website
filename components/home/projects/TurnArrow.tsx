import { Button } from "@/components/ui/button";
import styles from "./turn.module.css";

type Props = { label: string; className: string } & (
  | { turn: -1 | 1 }
  | { href: string; rel: "prev" | "next" }
);

/* El trazo se repite 40 unidades atrás: cuando una flecha sale del disco, la
   siguiente ya está entrando. */
const twice = (x: number, draw: string) => `M${x} ${draw}M${x - 40} ${draw}`;

/* Nodo, fibra y punta, como el icono del botón del hero. La fibra va con la
   punta y el nodo arrastra un hilo que solo se ve cuando la flecha se estira. */
export function Arrow({ viewBox = "3 4 18 16" }: { viewBox?: string }) {
  return (
    <svg viewBox={viewBox} className={styles.arrow} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className={styles.tail}>
        <path d={twice(6.2, "12h10.8")} strokeWidth="0.7" />
        <path d={twice(6.2, "12h.01")} strokeWidth="3.6" />
      </g>
      <g className={styles.tip}>
        <path d={twice(5.25, "12h12.75")} strokeWidth="1.3" />
        <path d={twice(13.3, "7.3l4.7 4.7-4.7 4.7")} strokeWidth="1.7" />
      </g>
    </svg>
  );
}

/* La tinta lleva su propia flecha, en blanco. Al crecer, el color del trazo
   cambia justo en su borde. */
export function Disc() {
  const arrow = <Arrow viewBox="-9 -9 42 42" />;
  return (
    <span className={`${styles.plate} ${styles.disc}`} aria-hidden="true">
      <span className={styles.pulse} />
      {arrow}
      <span className={styles.ink}>{arrow}</span>
    </span>
  );
}

/* El muro gira con botones y la cabecera navega con enlaces nativos. */
export function TurnArrow(props: Props) {
  const control = { "aria-label": props.label, className: `${styles.control} ${styles.round} ${props.className}` };
  return "turn" in props
    ? <Button {...control} data-turn={props.turn}><Disc /></Button>
    : <a {...control} href={props.href} rel={props.rel}><Disc /></a>;
}
