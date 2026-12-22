import { Boxes, CreditCard, Headset, type LucideIcon, ReceiptText, ShoppingBag, Truck } from "lucide-react";
import type { ProjectsMessages } from "@/lib/projects";
import { Scene } from "./Scene";
import styles from "./screens.module.css";

type Text = ProjectsMessages["items"]["hub"]["screen"];

const systems: readonly { id: keyof Text; Icon: LucideIcon; x: number; y: number }[] = [
  { id: "sales", Icon: ShoppingBag, x: 10, y: 8 },
  { id: "payments", Icon: CreditCard, x: 8, y: 20 },
  { id: "support", Icon: Headset, x: 10, y: 32 },
  { id: "stock", Icon: Boxes, x: 54, y: 8 },
  { id: "billing", Icon: ReceiptText, x: 56, y: 20 },
  { id: "shipping", Icon: Truck, x: 54, y: 32 },
];

/* Granos en espiral áurea, el mismo reparto que usa el cerebro del hero. Van
   en un solo trazo para no crear un nodo por grano. */
const grains = Array.from({ length: 190 }, (_, i) => {
  const spread = Math.sqrt((i + 0.5) / 190);
  const angle = i * 2.39996;
  const r = 0.1 + 0.17 * spread ** 2;
  const x = 32 + 6.4 * spread * Math.cos(angle) - r;
  const y = 20 + 6.4 * spread * Math.sin(angle);
  const d = (2 * r).toFixed(2);
  return `M${x.toFixed(2)} ${y.toFixed(2)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${d} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 -${d} 0`;
}).join("");

export function Integrations({ text }: { text: Text }) {
  return (
    <Scene ground={styles.deep}>
      <svg viewBox="0 0 64 40" className={styles.map}>
        {systems.map(({ id, x, y }, i) => {
          const edge = x < 32 ? 25 : 39;
          const middle = (x + edge) / 2;
          const d = `M${x} ${y} C${middle} ${y} ${middle} 20 ${edge} 20`;
          return (
            <g key={id}>
              <path className={styles.link} d={d} />
              <path className={styles.signal} d={d} pathLength={1} style={{ animationDelay: `${600 + i * 220}ms` }} />
            </g>
          );
        })}
        <circle cx="32" cy="20" r="9.4" className={styles.orbit} />
        <path className={styles.grain} d={grains} />
      </svg>
      {systems.map(({ id, Icon, x, y }) => (
        <div key={id} className={styles.system} style={{ left: `${x}em`, top: `${y}em` }}>
          <Icon /><span>{text[id]}</span>
        </div>
      ))}
    </Scene>
  );
}
