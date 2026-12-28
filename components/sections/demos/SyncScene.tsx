import type { CSSProperties } from "react";
import styles from "./sync-scene.module.css";

/* Maqueta isométrica del ejemplo de integración: una lámpara en el centro y
   cuatro sistemas alrededor, cada uno con sus datos convertidos en objetos.
   `x` baja hacia la derecha, `y` hacia la izquierda y `z` sube. */

type Point = readonly [x: number, y: number, z: number];

const project = ([x, y, z]: Point) => [((x - y) * 0.866).toFixed(1), ((x + y) * 0.5 - z).toFixed(1)] as const;
const points = (...list: Point[]) => list.map((point) => project(point).join()).join(" ");

/* Distancia de cada sistema a la lámpara, y mitad de su base. */
const REACH = 200;
const HALF = 62;
const HUB = 36;
const FLOOR = 8;

type Tone = "tile" | "body" | "accent" | "box";

function Block({ at: [x, y, z], size: [w, d, h], tone }: { at: Point; size: Point; tone: Tone }) {
  return (
    <g className={styles[tone]}>
      <polygon className={styles.left} points={points([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h])} />
      <polygon className={styles.right} points={points([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h])} />
      <polygon className={styles.top} points={points([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} />
    </g>
  );
}

/* Círculo apoyado en el suelo. */
function Disc({ r, z, className }: { r: number; z: number; className: string }) {
  return <ellipse className={className} cy={-z} rx={r * 1.2247} ry={r * 0.7071} />;
}

/* Dibujo plano sobre una cara: la que mira a la izquierda o a la derecha. */
const face = (side: "left" | "right", at: Point) => `matrix(${side === "left" ? "0.866 0.5" : "-0.866 0.5"} 0 -1 ${project(at).join(" ")})`;

function Store() {
  return (
    <>
      <Block at={[-36, -36, FLOOR]} size={[60, 72, 58]} tone="body" />
      <Block at={[-40, -40, FLOOR + 58]} size={[68, 80, 7]} tone="accent" />
      {/* Escaparate con la lámpara, puerta y ventana lateral. */}
      <g transform={face("right", [24, -36, FLOOR])}>
        <rect className={styles.glass} x={8} y={8} width={34} height={32} />
        <path className={styles.ink} d="M20 32h10l5-10H15zM24 22h2v-9h-2zM19 13h12v-2H19z" />
        <rect className={styles.dark} x={49} y={0} width={16} height={36} />
      </g>
      <g transform={face("left", [-36, 36, FLOOR])}>
        <rect className={styles.glass} x={12} y={14} width={36} height={24} />
        <path className={styles.frame} d="M30 14v24" />
      </g>
      {Array.from({ length: 8 }, (_, i) => {
        const y = -38 + i * 9.5;
        return <polygon key={i} className={i % 2 ? styles.stripe : styles.band} points={points([24, y, 60], [24, y + 9.5, 60], [44, y + 9.5, 47], [44, y, 47])} />;
      })}
    </>
  );
}

const LEVELS = 3;
const PER_LEVEL = 8;

function Shelf({ left }: { left: number }) {
  return (
    <>
      {Array.from({ length: LEVELS }, (_, level) => {
        const z = FLOOR + level * 29;
        return (
          <g key={level}>
            <Block at={[-52, -18, z]} size={[104, 34, 4]} tone="accent" />
            {Array.from({ length: PER_LEVEL }, (_, i) => {
              const place = level * PER_LEVEL + i;
              return (
                <g key={i} className={styles.item} data-out={place >= left || undefined} style={{ "--late": place % PER_LEVEL } as CSSProperties}>
                  <Block at={[-49 + i * 12.4, -10, z + 4]} size={[10, 20, 16]} tone="box" />
                </g>
              );
            })}
            {level < LEVELS - 1 && [-52, 49].map((x) => <Block key={x} at={[x, 13, z + 4]} size={[3, 3, 25]} tone="accent" />)}
          </g>
        );
      })}
    </>
  );
}

const PAPER = 84;

function Printer({ units, most }: { units: number; most: number }) {
  const slot = FLOOR + 32;
  const shown = 24 + (PAPER - 24) * (units / most);
  return (
    <>
      <Block at={[-38, -30, FLOOR]} size={[76, 58, 32]} tone="body" />
      <polygon className={styles.dark} points={points([-29, -8, slot], [29, -8, slot], [29, -1, slot], [-29, -1, slot])} />
      {/* El recibo asoma por la ranura: cuanto mayor es la venta, más largo. */}
      <clipPath id="sync-slot">
        <polygon points={points([-29, -4, slot], [29, -4, slot], [29, -4, slot + 120], [-29, -4, slot + 120])} />
      </clipPath>
      <g clipPath="url(#sync-slot)">
        <g className={styles.paper} style={{ transform: `translateY(${(PAPER - shown).toFixed(1)}px)` }}>
          <g transform={face("left", [-24, -4, slot])}>
            <rect className={styles.sheet} width={48} height={PAPER} />
            <path className={styles.print} d="M8 74h20M8 64h32M8 56h32M8 48h32M8 40h32M8 32h32M8 24h32M8 16h32M8 8h32" />
          </g>
        </g>
      </g>
      <g transform={face("left", [-38, 28, FLOOR])}>
        <rect className={styles.dark} x={8} y={8} width={34} height={14} />
        <circle className={styles.glass} cx={56} cy={15} r={4} />
        <circle className={styles.glass} cx={67} cy={15} r={4} />
      </g>
    </>
  );
}

const CRATES = 6;

function Truck({ boxes }: { boxes: number }) {
  return (
    <>
      <Block at={[-56, -22, FLOOR + 8]} size={[108, 44, 6]} tone="accent" />
      {Array.from({ length: CRATES }, (_, i) => {
        /* Se carga desde la cabina; se pinta de atrás hacia delante. */
        const column = Math.floor(i / 2);
        const place = (2 - column) * 2 + (1 - (i % 2));
        return (
          <g key={i} className={styles.item} data-out={place >= boxes || undefined} style={{ "--late": place } as CSSProperties}>
            <Block at={[-53 + column * 25, -20 + (i % 2) * 20, FLOOR + 14]} size={[22, 18, 22]} tone="box" />
          </g>
        );
      })}
      <Block at={[25, -22, FLOOR + 8]} size={[30, 44, 40]} tone="body" />
      <g transform={face("right", [55, -22, FLOOR + 8])}>
        <rect className={styles.glass} x={5} y={19} width={34} height={16} />
        <circle className={styles.glass} cx={8} cy={8} r={4} />
        <circle className={styles.glass} cx={36} cy={8} r={4} />
      </g>
      <g transform={face("left", [25, 22, FLOOR + 8])}>
        <rect className={styles.glass} x={9} y={19} width={16} height={16} />
      </g>
      <g transform={face("left", [-56, 22, FLOOR])}>
        {[18, 94].map((x) => (
          <g key={x}>
            <circle className={styles.dark} cx={x} cy={9} r={10} />
            <circle className={styles.hubcap} cx={x} cy={9} r={4} />
          </g>
        ))}
      </g>
    </>
  );
}

export function SyncScene({ linked, units, stock, boxes, pulse }: { linked: boolean; units: number; stock: number; boxes: number; pulse: number }) {
  /* De atrás hacia delante. */
  const systems = [
    { id: "store", x: -1, y: 0, drawing: <Store /> },
    { id: "stock", x: 0, y: -1, drawing: <Shelf left={stock - units} /> },
    { id: "books", x: 0, y: 1, drawing: <Printer units={units} most={stock} /> },
    { id: "shipping", x: 1, y: 0, drawing: <Truck boxes={boxes} /> },
  ];
  const cable = (x: number, y: number) => `M${project([x * HUB, y * HUB, 0]).join(" ")}L${project([x * (REACH - HALF), y * (REACH - HALF), 0]).join(" ")}`;
  const station = ({ id, x, y, drawing }: (typeof systems)[number], order: number) => (
    <g key={id} transform={`translate(${project([x * REACH, y * REACH, 0]).join(" ")})`}>
      <g className={styles.station} style={{ "--order": order } as CSSProperties}>
        <Block at={[-HALF, -HALF, 0]} size={[HALF * 2, HALF * 2, FLOOR]} tone="tile" />
        {drawing}
      </g>
    </g>
  );
  return (
    <svg aria-hidden="true" viewBox="-290 -222 580 402" className={styles.scene} data-linked={linked || undefined}>
      <Disc r={104} z={0} className={styles.pool} />
      <Disc r={70} z={0} className={styles.poolInner} />
      {systems.map(({ id, x, y }, order) => (
        <g key={id} style={{ "--order": order } as CSSProperties}>
          <path className={styles.cable} d={cable(x, y)} />
          <path className={styles.live} pathLength={1} d={cable(x, y)} />
          {linked && <path key={pulse} className={styles.pulse} pathLength={1} d={cable(x, y)} />}
        </g>
      ))}
      {systems.slice(0, 2).map(station)}
      <g>
        <Disc r={HUB} z={0} className={styles.plinthSide} />
        <Disc r={HUB} z={FLOOR} className={styles.plinth} />
        <path className={styles.beam} d="M-38 -68L-44 -8A44 25 0 0 0 44 -8L38 -68Z" />
        <Disc r={17} z={FLOOR + 1} className={styles.foot} />
        <path className={styles.stem} d={`M0 ${-FLOOR - 2}V-74`} />
        <g key={pulse} className={styles.shade}>
          <path className={styles.cloth} d="M-17 -118L-39 -70A39 22 0 0 0 39 -70L17 -118Z" />
          <path className={styles.clothSide} d="M17 -118L39 -70A39 22 0 0 1 8 -48.5L4 -110Z" />
          <ellipse className={styles.clothTop} cy={-118} rx={17} ry={9} />
        </g>
      </g>
      {systems.slice(2).map((system, i) => station(system, i + 2))}
    </svg>
  );
}
