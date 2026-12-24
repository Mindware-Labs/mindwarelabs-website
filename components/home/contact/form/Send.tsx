import { Button } from "@/components/ui/button";
import { Surface } from "../../sinapsis/Surface";
import sinapsis from "../../sinapsis/sinapsis.module.css";
import { useSinapsis } from "../../sinapsis/use-sinapsis";
import styles from "./send.module.css";

/* Al enviar, la flecha sale y su fibra queda hecha una corriente de granos. El
   encuadre centra el dibujo en el disco. */
function Flight() {
  return (
    <svg viewBox="-0.65 0.65 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={styles.flight}>
      <g className={styles.arrow}>
        <path d="M6.4 17.6 17 7" strokeWidth="1.4" />
        <path d="M9.2 6.8h8v8" strokeWidth="1.8" />
        <path d="M6.4 17.6h.01" strokeWidth="3.6" />
      </g>
      <path className={styles.stream} d="M-2 26 26 -2" strokeWidth="2.6" pathLength="60" />
    </svg>
  );
}

type Labels = { open: string; sending: string; failed: string };

/* El botón principal, ahora para enviar. Las tres etiquetas ocupan el mismo
   sitio: mide lo que la más larga y no cambia de un estado a otro. */
export function Send({ labels, stage }: { labels: Labels; stage: keyof Labels }) {
  const { control, layers } = useSinapsis();
  const busy = stage === "sending";
  return (
    <Button
      type="submit"
      aria-disabled={busy || undefined}
      data-send=""
      data-busy={busy ? "" : undefined}
      className={`${sinapsis.cta} ${styles.send}`}
      {...control}
    >
      <Surface layers={layers} icon={<Flight />}>
        <span className={styles.labels}>
          {(["open", "sending", "failed"] as const).map((key) => (
            <span key={key} aria-hidden={key !== stage || undefined}>{labels[key]}</span>
          ))}
        </span>
      </Surface>
    </Button>
  );
}
