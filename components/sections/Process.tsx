import { newsreader } from "@/components/home/newsreader";
import { Still } from "@/components/matter/Still";
import type { LandingMessages } from "@/lib/landing";
import styles from "./process.module.css";

/* Fondo de cada etapa: de la oscuridad de lo suelto a la luz de lo entregado. */
const GROUNDS: Record<string, { name: string; style: string }> = {
  discovery: { name: "night", style: "night" },
  design: { name: "", style: "" },
  development: { name: "amethyst", style: `night ${styles.amethyst}` },
  delivery: { name: "tint", style: styles.lavender },
};

export function Process({ process }: { process: LandingMessages["process"] }) {
  return (
    <section id="process" aria-labelledby="process-title" className={`page-root ${newsreader.variable}`}>
      <div data-night data-ground="night" className={`night ${styles.opening}`}>
        <div aria-hidden="true" data-seam data-ground="night" className={`seam ${styles.seam}`} />
        <div className={`page-frame ${styles.intro}`}>
          <div>
            <h2 id="process-title" tabIndex={-1} className="display" data-rise>{process.heading} <em>{process.headingRest}</em></h2>
            <p className="lead" data-exit>{process.intro}</p>
          </div>
          {/* Las piezas sueltas se ven aquí y se juntan en la primera etapa. */}
          <div aria-hidden="true" data-matter="loose" className={styles.loose}><Still shape="loose" /></div>
        </div>
      </div>
      <div data-room className={styles.stages}>
      {/* La luz de la sala: una sola capa fija que pasa de un fondo a otro. */}
      <div aria-hidden="true" className={styles.room}>
        <div>
          {process.items.map(({ shape }) => <i key={shape} data-light className={GROUNDS[shape].style} />)}
          <i data-light />
        </div>
      </div>
      <ol data-steps data-rail-space>
        {process.items.map(({ shape, title, text, result }, index) => {
          const ground = GROUNDS[shape];
          return (
            <li key={shape} data-ground={ground.name} data-night={ground.style.startsWith("night") ? "" : undefined} className={`${styles.stage} ${ground.style}`}>
              {/* Cada etapa lleva su copia de la barra, recortada a su fondo:
                  al desplazar, la barra cambia de tinta justo en el borde. */}
              <div aria-hidden="true" className={styles.window}>
                <div data-rail className={styles.rail}>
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
                <div data-step-text className={styles.text}>
                  <h3 className="headline">{title}</h3>
                  <p className="pitch">{text}</p>
                  <p className={styles.result}><span>{process.result}</span>{result}</p>
                </div>
              </div>
              <div aria-hidden="true" className={`veil ${styles.veil}`}><div /></div>
            </li>
          );
        })}
      </ol>
      </div>
    </section>
  );
}
