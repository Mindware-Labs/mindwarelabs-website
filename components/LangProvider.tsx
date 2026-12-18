"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { en, es } from "@/lib/translations";
import { LANG_COOKIE, LANG_COOKIE_MAX_AGE, type Lang } from "@/lib/detect-lang";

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
     la URL (`?lang`, provisional; HERO.md › 5.1), si no la cookie de
     preferencia y, si no hay, el del navegador (Accept-Language). Hoy no hay
     selector en la página; `setLang` y la cookie se quedan para el de la app
     final. */
  initialLang?: Lang;
  /* Solo para vistas de prueba (app/dev): otro diccionario con la misma forma,
     p. ej. el de textos largos de /dev/hero-stress. */
  messages?: Record<Lang, Translations>;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const t = messages[lang];

  /* Cambiar de idioma persiste la elección un año, para que el servidor la
     respete en las siguientes visitas en lugar de volver al del navegador. */
  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${LANG_COOKIE_MAX_AGE}; samesite=lax${secure}`;
  }, []);

  /* El layout ya pinta el <html lang> correcto en el HTML inicial; esto lo
     mantiene en sync cuando el usuario cambia de idioma a mano. */
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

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
