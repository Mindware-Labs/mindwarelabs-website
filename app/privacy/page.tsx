import type { Metadata } from "next";
import { SiteHeader } from "@/components/home/SiteHeader";
import { SiteFooter } from "@/components/home/footer/SiteFooter";
import { languageUrls } from "@/lib/metadata";
import { langQuery, requestLang } from "@/lib/request-lang";
import { messages } from "@/lib/translations";
import styles from "./privacy.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLang();
  const { title, description } = messages[lang].privacy;
  return { title, description, alternates: languageUrls("/privacy", lang) };
}

export default async function PrivacyPage() {
  const lang = await requestLang();
  const { privacy } = messages[lang];
  const query = await langQuery();
  return (
    <>
      <SiteHeader messages={messages[lang]} query={query} />
      <main id="content" tabIndex={-1} className={`page-root ${styles.main}`}>
        <div className="page-frame">
          <h1 className="display">{privacy.title}</h1>
          <p className={styles.updated}>{privacy.updated}</p>
          {privacy.blocks.map(({ title, text }) => (
            <section key={title} className={styles.block}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
