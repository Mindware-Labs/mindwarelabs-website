import { Button } from "@/components/ui/button";
import { Disc } from "./Arrow";
import surface from "./control.module.css";
import styles from "./arrow.module.css";

type Props = { label: string; className: string } & (
  | { turn: -1 | 1 }
  | { href: string; rel: "prev" | "next" }
);

/* El muro gira con botones y la cabecera navega con enlaces nativos. */
export function TurnArrow(props: Props) {
  const control = { "aria-label": props.label, className: `${surface.control} ${styles.round} ${props.className}` };
  return "turn" in props
    ? <Button {...control} data-turn={props.turn}><Disc /></Button>
    : <a {...control} href={props.href} rel={props.rel}><Disc /></a>;
}
