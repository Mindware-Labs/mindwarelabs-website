import type { Network } from "@/lib/social";
import styles from "./glyph.module.css";

/* Un trazo y la parte del recorrido de la tinta que le toca. */
type Stroke = { d: string; from: number; take: number; dot?: true };

/* Las dos marcas en contorno, con sus proporciones oficiales. El marco va de 3 a
   21, en píxeles enteros. Los trazos empiezan abajo a la izquierda, donde nace
   también la fibra de los enlaces. */
const drawings: Record<Network, readonly Stroke[]> = {
  instagram: [
    { d: "M3.75 15.7V8.3A4.55 4.55 0 0 1 8.3 3.75h7.4a4.55 4.55 0 0 1 4.55 4.55v7.4a4.55 4.55 0 0 1-4.55 4.55H8.3a4.55 4.55 0 0 1-4.55-4.55Z", from: 0, take: 0.72 },
    { d: "M8.2 12a3.8 3.8 0 0 1 7.6 0 3.8 3.8 0 0 1-7.6 0Z", from: 0.36, take: 0.5 },
    { d: "M16.75 7.25h.01", from: 0.86, take: 0.14, dot: true },
  ],
  linkedin: [
    { d: "M3.75 17.5V6.5A2.75 2.75 0 0 1 6.5 3.75h11a2.75 2.75 0 0 1 2.75 2.75v11a2.75 2.75 0 0 1-2.75 2.75h-11a2.75 2.75 0 0 1-2.75-2.75Z", from: 0, take: 0.72 },
    { d: "M8.25 16v-5", from: 0.36, take: 0.22 },
    { d: "M8.25 8.05h.01", from: 0.54, take: 0.14, dot: true },
    { d: "M11.75 16v-5", from: 0.5, take: 0.2 },
    { d: "M11.75 13.15a2 2 0 0 1 4 0V16", from: 0.66, take: 0.34 },
  ],
};

/* El dibujo y, encima, la tinta que lo recorre. */
export function Glyph({ network }: { network: Network }) {
  const strokes = drawings[network];
  return (
    <svg viewBox="0 0 24 24" className={styles.glyph} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {strokes.map(({ d, dot }) => <path key={d} d={d} className={dot && styles.dot} />)}
      <g className={styles.ink}>
        {strokes.map(({ d, from, take, dot }) => (
          <path key={d} d={d} pathLength="1" className={dot && styles.dot} style={{ "--from": from, "--take": take } as React.CSSProperties} />
        ))}
      </g>
    </svg>
  );
}
