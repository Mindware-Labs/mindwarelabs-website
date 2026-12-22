import { Boxes, CreditCard, Headset, ReceiptText, ShoppingBag, Truck } from "lucide-react";
import { Scene } from "./Scene";
import styles from "./visuals.module.css";

const systems = [
  { name: "Ventas", Icon: ShoppingBag, x: 10, y: 8 },
  { name: "Pagos", Icon: CreditCard, x: 8, y: 20 },
  { name: "Soporte", Icon: Headset, x: 10, y: 32 },
  { name: "Inventario", Icon: Boxes, x: 54, y: 8 },
  { name: "Facturación", Icon: ReceiptText, x: 56, y: 20 },
  { name: "Envíos", Icon: Truck, x: 54, y: 32 },
];

/* Granos en espiral áurea: el mismo reparto que usa el cerebro del hero. */
const grains = Array.from({ length: 190 }, (_, i) => {
  const radius = 6.4 * Math.sqrt((i + 0.5) / 190);
  const angle = i * 2.39996;
  return {
    x: (32 + radius * Math.cos(angle)).toFixed(3),
    y: (20 + radius * Math.sin(angle)).toFixed(3),
    r: (0.1 + 0.17 * (radius / 6.4) ** 2).toFixed(3),
  };
});

export function Integrations() {
  return (
    <Scene ground={styles.deep}>
      <svg viewBox="0 0 64 40" className={styles.map}>
        {systems.map(({ name, x, y }, i) => {
          const edge = x < 32 ? 25 : 39;
          const middle = (x + edge) / 2;
          const d = `M${x} ${y} C${middle} ${y} ${middle} 20 ${edge} 20`;
          return (
            <g key={name}>
              <path className={styles.link} d={d} />
              <path className={styles.signal} d={d} pathLength={1} style={{ animationDelay: `${600 + i * 220}ms` }} />
            </g>
          );
        })}
        <circle cx="32" cy="20" r="9.4" className={styles.orbit} />
        {grains.map(({ x, y, r }) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} className={styles.grain} />)}
      </svg>
      {systems.map(({ name, Icon, x, y }) => (
        <div key={name} className={styles.system} style={{ left: `${x}em`, top: `${y}em` }}>
          <Icon /><span>{name}</span>
        </div>
      ))}
    </Scene>
  );
}
