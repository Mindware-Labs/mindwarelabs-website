import { SinapsisCta } from "../sinapsis/Sinapsis";
import styles from "./invite.module.css";

/* Una invitación a escribir entre dos secciones, para quien ya se ha decidido.
   `amethyst` continúa el último panel de Servicios. No lleva `data-night`: la
   nube admite dos franjas oscuras a la vez y por aquí no pasa. */
export function Invite({ text, action, ground = "" }: { text: string; action: string; ground?: "" | "amethyst" }) {
  return (
    <div data-ground={ground} data-invite="" className={`page-root ${ground ? `night ${styles.amethyst}` : ""} ${styles.invite}`}>
      <div className={`page-frame ${styles.row}`} data-exit>
        <p className="headline">{text}</p>
        <SinapsisCta label={action} href="#contact" tone={ground ? "light" : undefined} />
      </div>
    </div>
  );
}
