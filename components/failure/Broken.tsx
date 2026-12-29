"use client";

import { useEffect, useState } from "react";
import { type Lang, resolveLang } from "@/lib/detect-lang";
import { failure } from "@/lib/failure";
import { Failure } from "./Failure";
import styles from "./failure.module.css";

/* Aquí no llega el idioma de la petición: se toma del documento. Si también ha
   fallado el layout, de la dirección y del navegador. */
const langNow = (): Lang => {
  if (typeof document === "undefined") return "en";
  const { lang } = document.documentElement;
  return resolveLang({ url: lang || new URLSearchParams(location.search).get("lang"), acceptLanguage: navigator.languages.join() });
};

export function Broken({ error, retry }: { error: unknown; retry: () => void }) {
  const [lang] = useState(langNow);
  const { title, text, retry: again, home } = failure[lang].broken;
  useEffect(() => console.error(error), [error]);
  return (
    <Failure title={title} text={text}>
      <button type="button" onClick={() => retry()} className={styles.action}>{again}</button>
      {/* Carga completa: lo que ha fallado puede seguir en memoria. */}
      <a href={`/?lang=${lang}`} className={`${styles.action} ${styles.quiet}`}>{home}</a>
    </Failure>
  );
}
