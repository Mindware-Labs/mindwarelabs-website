import { ArrowUp, FileText } from "lucide-react";
import { Scene } from "./Scene";
import styles from "./visuals.module.css";

export function Assistant() {
  return (
    <Scene ground={styles.amethyst}>
      <div className={styles.contract}>
        <h4>Contrato de servicio</h4>
        <s /><s /><s />
        <h5>8. Renovación</h5>
        <p><mark>El contrato se renueva cada doce meses, salvo aviso por escrito con treinta días de antelación.</mark></p>
        <s /><s />
        <h5>9. Soporte</h5>
        <s /><s /><s /><s /><s />
      </div>
      <div className={`${styles.window} ${styles.chat}`}>
        <p className={styles.ask}>¿Cuándo hay que avisar si no queremos renovar?</p>
        <p className={styles.reply}>Con treinta días de antelación y por escrito. Si no hay aviso, se renueva por doce meses.</p>
        <span className={styles.source}><FileText />Contrato de servicio, cláusula 8</span>
        <div className={styles.prompt}>Pregunta sobre tus documentos<span><ArrowUp /></span></div>
      </div>
      <svg viewBox="0 0 64 40" className={styles.map}>
        <path className={styles.cite} pathLength={1} d="M26.4 17.6 C30.6 17.6 29.2 19.8 33.3 19.8" />
        <circle className={styles.citeEnd} cx="26.4" cy="17.6" r=".5" />
        <circle className={styles.citeEnd} cx="33.3" cy="19.8" r=".5" />
      </svg>
    </Scene>
  );
}
