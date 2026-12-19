"use client";

import { useLang } from "@/components/LangProvider";
import styles from "./hero.module.css";

/* Espacio temporal reservado para el elemento visual del hero. Sustituir este
   componente cuando se defina la pieza definitiva sin alterar el resto de la
   composición. */
export function HeroPlaceholder() {
  const { t } = useLang();

  return (
    <div className={styles.visualCell}>
      <div className={styles.placeholder}>
        <p className={styles.placeholderText}>{t.hero.visualPlaceholder}</p>
      </div>
    </div>
  );
}
