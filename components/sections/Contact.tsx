import { Still } from "@/components/matter/Still";
import type { LandingMessages } from "@/lib/landing";
import { CONTACT_EMAIL } from "@/lib/site";
import { ContactForm } from "./ContactForm";
import styles from "./contact.module.css";

export function Contact({ contact, query }: { contact: LandingMessages["contact"]; query: string }) {
  return (
    <section id="contact" data-night data-ground="night" aria-labelledby="contact-title" className={`page-root night ${styles.section}`}>
      <div aria-hidden="true" data-expand className={styles.ground} />
      <div className={`page-frame ${styles.layout}`}>
        <div className={styles.aside}>
          <h2 id="contact-title" className="display" data-rise>{contact.heading}</h2>
          <p className="lead">{contact.intro}</p>
          <p className={styles.direct}>
            {contact.emailLabel}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
          <div aria-hidden="true" data-matter="mark" className={styles.object}><Still shape="mark" /></div>
        </div>
        <ContactForm contact={contact} query={query} />
      </div>
    </section>
  );
}
