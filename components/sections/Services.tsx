import type { ReactNode } from "react";
import type { DemoMessages } from "@/lib/demos";
import type { Lang } from "@/lib/detect-lang";
import type { LandingMessages, ServiceId } from "@/lib/landing";
import { BookingDemo, CloudDemo, ExtractDemo, FlowDemo, SheetDemo, SyncDemo } from "./demos/Demos";
import styles from "./services.module.css";

/* Cada servicio se explica con una pieza que se puede usar, y cada una tiene
   su propia composición. */
export function Services({ services, demos, lang }: { services: LandingMessages["services"]; demos: DemoMessages; lang: Lang }) {
  const pieces: Record<ServiceId, ReactNode> = {
    software: <SheetDemo text={demos.sheet} />,
    devices: <BookingDemo text={demos.booking} />,
    integrations: <SyncDemo text={demos.sync} />,
    automation: <FlowDemo text={demos.flow} />,
    cloud: <CloudDemo text={demos.cloud} locale={lang} />,
    data: <ExtractDemo text={demos.extract} />,
  };
  return (
    <section id="services" data-matter="" aria-labelledby="services-title" className={`page-root ${styles.section}`}>
      <div data-night="dive" className={`night ${styles.intro}`}>
        <div className="page-frame">
          <h2 id="services-title" data-rise>{services.heading}</h2>
          <p className="lead">{services.intro}</p>
        </div>
      </div>
      <ul data-stack>
        {services.items.map(({ id, title, text, symptom }) => (
          <li key={id} data-night={id === "data" ? "" : undefined} className={`${styles.service} ${styles[id]} ${id === "data" ? "night" : ""}`}>
            <div className={`page-frame ${styles.layout}`}>
              <div className={styles.text}>
                <h3 data-rise>{title}</h3>
                <div>
                  <p className={styles.summary}>{text}</p>
                  <p className={styles.symptom}><b>{services.symptom}</b> {symptom}</p>
                </div>
              </div>
              <div data-piece className={styles.piece}>{pieces[id]}</div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
