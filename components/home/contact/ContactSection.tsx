import { contactMessages } from "@/lib/contact";
import type { Lang } from "@/lib/detect-lang";
import { CONTACT_EMAIL } from "@/lib/site";
import { newsreader } from "../newsreader";
import heading from "../section-title.module.css";
import { Connection } from "./channel";
import styles from "./contact.module.css";
import { Email } from "./email/Email";
import { ContactForm } from "./form/ContactForm";
import intro from "./intro.module.css";
import light from "./light.module.css";
import { Sculpture } from "./sculpture/Sculpture";

/* El cierre de la portada: a un lado, la invitación y un sobre de partículas. Al otro, el formulario que los conecta. */
export function ContactSection({ lang }: { lang: Lang }) {
  const { title, titleRest, lead, direct, copy, copied, ...labels } = contactMessages[lang];

  return (
    <section id="contact" data-matter="" data-ground="" aria-labelledby="contact-title" className={`${styles.section} ${newsreader.variable}`}>
      <div className={`${styles.contact} ${light.studio}`} data-contact="">
        <Connection>
          <div className={styles.story}>
            <div className={intro.intro} data-intro="">
              <h2 id="contact-title" data-exit tabIndex={-1} className={`${heading.title} ${intro.title}`}>{title} <em>{titleRest}</em></h2>
              <p className={intro.lead}>{lead}</p>
            </div>
            <Sculpture />
          </div>
          <Email address={CONTACT_EMAIL} direct={direct} copy={copy} copied={copied} />
          <ContactForm labels={labels} privacyHref={`/privacy?lang=${lang}`} />
        </Connection>
      </div>
    </section>
  );
}
