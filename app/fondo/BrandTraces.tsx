import styles from "./fondo.module.css";

/* Pistas con la gramática del símbolo de Mindware: tramos verticales que
   giran a 30° y terminan en un nodo circular. Suben desde el borde inferior
   en el lado del elemento visual. No repiten el logo: solo su lenguaje. */

type Trace = {
  x: number;
  /* Altura a la que gira (o termina, si no gira). */
  bend: number;
  /* Giro: -1 izquierda, 1 derecha, 0 recto. */
  dir?: -1 | 0 | 1;
  /* Largo del tramo diagonal. */
  run?: number;
  /* Altura final del nodo tras el giro. */
  end?: number;
  accent?: "orchid" | "amethyst";
};

const TRACES: Trace[] = [
  { x: 120, bend: 640, dir: -1, run: 80, end: 470 },
  { x: 200, bend: 720 },
  { x: 280, bend: 560, dir: -1, run: 90, end: 360 },
  { x: 360, bend: 300, accent: "amethyst" },
  { x: 440, bend: 600, dir: 1, run: 100, end: 420, accent: "orchid" },
  { x: 520, bend: 760 },
  { x: 600, bend: 520, dir: 1, run: 110, end: 250, accent: "amethyst" },
  { x: 680, bend: 680 },
];

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;
const BOTTOM = 900;

function points(t: Trace) {
  if (!t.dir || !t.run || t.end === undefined) {
    return { d: `M${t.x} ${BOTTOM} V${t.bend}`, node: [t.x, t.bend] as const };
  }
  const x2 = t.x + t.dir * t.run * COS30;
  const y2 = t.bend - t.run * SIN30;
  return {
    d: `M${t.x} ${BOTTOM} V${t.bend} L${x2.toFixed(1)} ${y2.toFixed(1)} V${t.end}`,
    node: [x2, t.end] as const,
  };
}

export function BrandTraces() {
  return (
    <svg
      className={styles.traces}
      viewBox="40 0 680 900"
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden="true"
    >
      {TRACES.map((t) => {
        const { d, node } = points(t);
        return (
          <g key={t.x}>
            <path d={d} className={styles.trace} />
            {t.accent === "amethyst" && <path d={d} className={styles.pulse} pathLength={1} />}
            <circle
              cx={node[0]}
              cy={node[1]}
              r={t.accent ? 4 : 4.5}
              className={
                t.accent === "amethyst"
                  ? styles.nodeAmethyst
                  : t.accent === "orchid"
                    ? styles.nodeOrchid
                    : styles.node
              }
            />
          </g>
        );
      })}
    </svg>
  );
}
