import type { Metadata } from "next";
import Link from "next/link";
import { Failure } from "@/components/failure/Failure";
import styles from "@/components/failure/failure.module.css";
import { SiteHeader } from "@/components/home/SiteHeader";
import { failure } from "@/lib/failure";
import { langQuery, requestLang } from "@/lib/request-lang";
import { messages } from "@/lib/translations";

/* Sin direcciones propias: las del layout señalarían a la portada. */
export async function generateMetadata(): Promise<Metadata> {
  const { title, text } = failure[await requestLang()].missing;
  return { title: title.replace(/\.$/, ""), description: text, alternates: { canonical: null, languages: {} } };
}

/* Next.js envía esta página dentro de todas las demás: por eso va sin pie. */
export default async function NotFound() {
  const lang = await requestLang();
  const query = await langQuery();
  const { home, ...text } = failure[lang].missing;
  return (
    <>
      <SiteHeader messages={messages[lang]} query={query} />
      <Failure {...text}>
        <Link href={`/${query}`} prefetch={false} className={styles.action}>{home}</Link>
      </Failure>
    </>
  );
}
