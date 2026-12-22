import type { LandingMessages } from "@/lib/landing";
import styles from "./services.module.css";

/* Cada servicio reserva un recuadro (`data-matter`) donde la nube del
   escenario toma su forma. El texto no depende de ella. */
export function Services({ services }: { services: LandingMessages["services"] }) {
  return (
    <section id="services" aria-labelledby="services-title" className={`page-root ${styles.section}`}>
      <div className={`page-frame ${styles.intro}`}>
        <h2 id="services-title" className="display" data-rise>{services.heading}</h2>
        <p className="lead">{services.intro}</p>
      </div>
      <ul className="page-frame">
        {services.items.map(({ shape, title, text, symptom }) => (
          <li key={shape} className={styles.service}>
            <div aria-hidden="true" data-matter={shape} className={styles.object} />
            <div className={styles.text}>
              <h3 data-rise>{title}</h3>
              <p className={styles.summary}>{text}</p>
              <p className={styles.symptom}>
                <span>{services.symptom}</span>
                {symptom}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
