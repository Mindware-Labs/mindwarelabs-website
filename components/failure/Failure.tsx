import type { ReactNode } from "react";
import styles from "./failure.module.css";

/* El cuerpo de la página no encontrada y el de la que falla. */
export function Failure({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <main id="content" tabIndex={-1} className={`page-root ${styles.main}`}>
      <div className="page-frame">
        <h1 className="display">{title}</h1>
        <p className={styles.text}>{text}</p>
        <div className={styles.actions}>{children}</div>
      </div>
    </main>
  );
}
