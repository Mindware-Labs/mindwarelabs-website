import Image from "next/image";
import type { Messages } from "@/lib/translations";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
import styles from "./footer.module.css";

export function SiteFooter({ footer, nav, query }: { footer: Messages["footer"]; nav: Messages["nav"]; query: string }) {
  return (
    <footer data-night data-ground="night" className={`page-root night ${styles.footer}`}>
      <div className="page-frame">
        <div className={styles.top}>
          <div>
            <Image src="/images/logos/white_logo_transparent_background.png" width={3400} height={1171} sizes="16rem" alt={SITE_NAME} className={styles.logo} />
            <p className={styles.line}>{footer.line}</p>
          </div>
          <nav aria-label={footer.sections}>
            <h2>{footer.sections}</h2>
            <ul>{nav.links.map(({ id, label }) => <li key={id}><a href={`/${query}#${id}`}>{label}</a></li>)}</ul>
          </nav>
          <div>
            <h2>{footer.contact}</h2>
            <ul>
              <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
              <li>{footer.place}</li>
            </ul>
          </div>
          <div>
            <h2>{footer.legal}</h2>
            <ul><li><a href={`/privacy${query}`}>{footer.privacy}</a></li></ul>
          </div>
        </div>
        <p className={styles.bottom}>© {new Date().getFullYear()} {SITE_NAME}</p>
      </div>
      <p aria-hidden="true" data-sign className={styles.sign}>{SITE_NAME}</p>
    </footer>
  );
}
