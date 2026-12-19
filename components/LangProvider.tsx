"use client";

import { createContext, useContext } from "react";
import { en, es } from "@/lib/translations";
import type { Lang } from "@/lib/detect-lang";

type Translations = typeof en;

interface LangContextValue {
  lang: Lang;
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
  /* Idioma resuelto en el servidor (lib/detect-lang.ts › resolveLang): el del
     navegador (Accept-Language), salvo `?lang` en pruebas. No hay selector
     manual, así que no cambia durante la visita. */
  initialLang?: Lang;
  /* Solo para vistas de prueba (app/dev): otro diccionario con la misma forma,
     p. ej. uno de textos extremos para probar el peor caso. */
  messages?: Record<Lang, Translations>;
}) {
  const lang = initialLang;
  const t = messages[lang];

  /* El layout pinta en el HTML inicial el <html lang> y el título correctos. */
  return (
    <LangContext.Provider value={{ lang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be inside LangProvider");
  return ctx;
}
