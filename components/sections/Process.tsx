import { Still } from "@/components/matter/Still";
import type { LandingMessages } from "@/lib/landing";
import styles from "./process.module.css";

/* Fondo de cada etapa: de la oscuridad del enredo a la luz de lo entregado. */
const GROUNDS: Record<string, { name: string; style: string }> = {
  discovery: { name: "night", style: "night" },
  design: { name: "", style: "" },
  development: { name: "amethyst", style: `night ${styles.amethyst}` },
  delivery: { name: "tint", style: styles.lavender },
};

export function Process({ process }: { process: LandingMessages["process"] }) {
  return (
    <section id="process" aria-labelledby="process-title" className="page-root">
      <div data-night data-ground="night" className={`night ${styles.opening}`}>
        <div className={`page-frame ${styles.intro}`}>
          <div>
            <h2 id="process-title" className="display" data-rise>{process.heading}</h2>
            <p className="lead">{process.intro}</p>
          </div>
          {/* El enredo inicial se ve aquí y pasa a la primera etapa. */}
          <div aria-hidden="true" data-matter="discovery" className={styles.tangle}><Still shape="discovery" /></div>
        </div>
      </div>
      <ol data-steps>
        {process.items.map(({ shape, title, text, result }, index) => {
          const ground = GROUNDS[shape];
          return (
            <li key={shape} data-ground={ground.name} data-night={ground.style.startsWith("night") ? "" : undefined} className={`${styles.stage} ${ground.style}`}>
              {/* Cada etapa lleva su copia de la barra, recortada a su fondo:
                  al desplazar, la barra cambia de tinta justo en el borde. */}
              <div aria-hidden="true" className={styles.window}>
                <div className={styles.rail}>
                  <div className="page-frame">
                    <div className={styles.names}>
                      {process.items.map((item, i) => <span key={item.shape} data-on={i <= index ? "" : undefined}>{item.title}</span>)}
                    </div>
                    <div className={styles.track}><div data-step-line /></div>
                  </div>
                </div>
              </div>
              <div className={`page-frame ${styles.step}`}>
                <div aria-hidden="true" data-matter={shape} className={styles.object}><Still shape={shape} /></div>
                <div className={styles.text}>
                  <h3>{title}</h3>
                  <p className={styles.summary}>{text}</p>
                  <p className={styles.result}><span>{process.result}</span>{result}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
