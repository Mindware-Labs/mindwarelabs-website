import { Still } from "@/components/matter/Still";
import type { LandingMessages } from "@/lib/landing";
import styles from "./process.module.css";

export function Process({ process }: { process: LandingMessages["process"] }) {
  return (
    <section id="process" data-night aria-labelledby="process-title" className={`page-root night ${styles.section}`}>
      <div className={`page-frame ${styles.intro}`}>
        <div>
          <h2 id="process-title" className="display" data-rise>{process.heading}</h2>
          <p className="lead">{process.intro}</p>
        </div>
        {/* El enredo inicial se ve aquí y pasa a la primera etapa. */}
        <div aria-hidden="true" data-matter="discovery" className={styles.tangle}><Still shape="discovery" /></div>
      </div>
      <div data-steps>
        <div aria-hidden="true" data-steps-rail className={styles.rail}>
          <div className="page-frame">
            <div className={styles.names}>
              {process.items.map(({ shape, title }) => <span key={shape} data-step-name>{title}</span>)}
            </div>
            <div className={styles.track}><div data-step-line /></div>
          </div>
        </div>
        <ol className="page-frame">
          {process.items.map(({ shape, title, text, result }) => (
            <li key={shape} data-step className={styles.step}>
              <div aria-hidden="true" data-matter={shape} className={styles.object}><Still shape={shape} /></div>
              <div className={styles.text}>
                <h3>{title}</h3>
                <p className={styles.summary}>{text}</p>
                <p className={styles.result}><span>{process.result}</span>{result}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
