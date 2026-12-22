import type { Metadata } from "next";
import { SiteHeader } from "@/components/home/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { langQuery, requestLang } from "@/lib/request-lang";
import { messages } from "@/lib/translations";
import styles from "./privacy.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = messages[await requestLang()].privacy;
  return { title, description, alternates: { canonical: "/privacy" } };
}

export default async function PrivacyPage() {
  const { nav, theme, privacy, footer } = messages[await requestLang()];
  const query = await langQuery();
  return (
    <>
      <SiteHeader nav={nav} theme={theme} query={query} />
      <main className={`page-root ${styles.main}`}>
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
      <SiteFooter footer={footer} nav={nav} query={query} />
    </>
  );
}
