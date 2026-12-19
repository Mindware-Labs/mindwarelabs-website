"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { en, es } from "@/lib/translations";
import { LANG_COOKIE, LANG_COOKIE_MAX_AGE, LANG_PARAM, type Lang } from "@/lib/detect-lang";

type Translations = typeof en;

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translations;
}

const LangContext = createContext<LangContextValue | null>(null);

const MESSAGES: Record<Lang, Translations> = { en, es };

export function LangProvider({
  children,
  initialLang = "en",
  messages = MESSAGES,
}: {
  children: React.ReactNode;
  /* Idioma resuelto en el servidor (lib/detect-lang.ts › resolveLang): el de
     la URL (`?lang`, para pruebas), si no la cookie de preferencia y, si no
     hay, el del navegador (Accept-Language). El selector de la cabecera
     (components/home/LanguageSwitcher.tsx) cambia el idioma con `setLang`. */
  initialLang?: Lang;
  /* Solo para vistas de prueba (app/dev): otro diccionario con la misma forma,
     p. ej. uno de textos extremos para probar el peor caso. */
  messages?: Record<Lang, Translations>;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const t = messages[lang];

  /* Cambiar de idioma persiste la elección un año, para que el servidor la
     respete en las siguientes visitas en lugar de volver al del navegador.
     También quita `?lang` de la dirección: la URL manda sobre la cookie, así
     que un parámetro anterior revertiría la elección al recargar. Se usa
     `history.replaceState` con estado `null`, como en la guía de Next
     (linking-and-navigating › window.history): así Next copia su estado
     interno y actualiza la URL de su router. Pasarle `history.state` haría
     que lo tratara como una llamada interna y conservara `?lang`, que
     volvería en el siguiente refresco del router. No añade entrada al
     historial ni recarga la página. */
  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${LANG_COOKIE_MAX_AGE}; samesite=lax${secure}`;
    const url = new URL(window.location.href);
    if (url.searchParams.has(LANG_PARAM)) {
      url.searchParams.delete(LANG_PARAM);
      window.history.replaceState(null, "", url);
    }
  }, []);

  /* El layout ya pinta el <html lang> y el título correctos en el HTML
     inicial; esto los mantiene en sync cuando el usuario cambia de idioma. */
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = messages[lang].meta.title;
  }, [lang, messages]);

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be inside LangProvider");
  return ctx;
}
