import { Check } from "lucide-react";
import { Scene } from "./Scene";
import styles from "./visuals.module.css";

const steps = [
  { title: "Factura recibida", detail: "Leída desde el correo", state: "done" },
  { title: "Datos validados", detail: "Coincide con la orden de compra", state: "done" },
  { title: "Aprobación de Finanzas", detail: "Asignada a Elena R.", state: "now" },
  { title: "Registro contable", detail: "Al aprobar", state: "next" },
];

export function Approvals() {
  return (
    <Scene ground={styles.plum}>
      <div className={styles.invoice}>
        <h4>Factura</h4>
        <small>Papelería Andina</small>
        <dl>
          <div data-read><dt>Orden</dt><dd>OC-218</dd></div>
          <div><dt>Resmas de papel</dt><dd>$240</dd></div>
          <div><dt>Cartuchos</dt><dd>$310</dd></div>
          <div><dt>Envío</dt><dd>$20</dd></div>
          <div data-read data-total><dt>Total</dt><dd>$570</dd></div>
        </dl>
      </div>
      <div className={`${styles.window} ${styles.flow}`}>
        <ol>
          {steps.map(({ title, detail, state }) => (
            <li key={title} data-state={state}>
              <span>{state === "done" ? <Check /> : null}</span>
              <div>
                <p>{title}</p>
                <small>{detail}</small>
                {state === "now" ? <em><b>Aprobar</b><i>Devolver</i></em> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Scene>
  );
}
