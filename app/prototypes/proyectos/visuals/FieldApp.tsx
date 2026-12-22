import { Check, CloudOff, Navigation2 } from "lucide-react";
import { Scene } from "./Scene";
import styles from "./visuals.module.css";

const ROUTE = "M6 33 L6 25 Q6 23 8 23 L17 23 Q19 23 19 21 L19 13 Q19 11 21 11 L31 11 Q33 11 33 13 L33 27";
const stops = [
  { name: "Taller Norte", task: "Revisión de equipo", state: "done" },
  { name: "Bodega Central", task: "Entrega y firma", state: "done" },
  { name: "Clínica del Parque", task: "Mantenimiento", state: "now" },
  { name: "Oficina Sur", task: "Instalación", state: "next" },
];

export function FieldApp() {
  return (
    <Scene ground={styles.lavender}>
      <svg viewBox="0 0 64 40" className={styles.map}>
        <g className={styles.blocks}>
          <path d="M-40 -20h42v27h-42ZM9 -20h7v28H9ZM22 -20h8v28h-8ZM36 -20h70v28H36ZM-40 14h43v6h-43ZM9 14h7v6H9ZM22 14h8v14h-8ZM36 14h70v14H36ZM-40 26h43v34h-43ZM9 26h7v34H9ZM22 34h8v26h-8ZM36 34h70v26H36Z" />
        </g>
        <path className={styles.park} d="M22 14h8v14h-8Z" />
        <path className={styles.routeBase} d={ROUTE} />
        <path className={styles.route} d={ROUTE} pathLength={1} />
        {[[6, 33], [19, 17], [33, 27]].map(([x, y]) => <circle key={x} className={styles.stop} cx={x} cy={y} r="1.1" />)}
        <circle className={styles.halo} cx="26" cy="11" r="3" />
        <circle className={styles.here} cx="26" cy="11" r="1.35" />
      </svg>
      <div className={`${styles.phone} ${styles.field}`}>
        <div className={styles.offline}><CloudOff />Sin conexión, todo guardado</div>
        <h4>Ruta de hoy</h4>
        <ol>
          {stops.map(({ name, task, state }) => (
            <li key={name} data-state={state}>
              <span>{state === "done" ? <Check /> : null}</span>
              <div><p>{name}</p><small>{task}</small></div>
            </li>
          ))}
        </ol>
        <div className={styles.pay}><Navigation2 />Iniciar visita</div>
      </div>
    </Scene>
  );
}
