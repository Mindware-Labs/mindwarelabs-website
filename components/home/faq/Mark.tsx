import styles from "./mark.module.css";

/* El signo que cierra la pregunta, dibujado con un trazo sobre el de Geist.
   De su punto sale la línea que va a buscar la respuesta. */
export function Mark() {
  return (
    <span className={styles.mark}>
      ?
      <svg viewBox="0 0 57.4 72.6" fill="none" aria-hidden="true">
        <path d="M10.1 22.9C11 13 19.1 5.1 30.1 5.1C39.6 5.1 47.3 12 47.3 20.6C47.3 27.1 41.3 32.6 36.6 35.5C31.6 38.6 28.3 44.4 28.3 51.4V64.5" />
        <circle cx="28.3" cy="64.5" r="5.2" />
      </svg>
      <span className={styles.line} data-line="" />
      <span className={styles.path} />
    </span>
  );
}
