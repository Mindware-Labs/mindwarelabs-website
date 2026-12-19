"use client";

import { useSearchParams } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { LANG_PARAM, type Lang } from "@/lib/detect-lang";
import { cn } from "@/lib/utils";

const LANGS: readonly Lang[] = ["es", "en"];

/* Selector ES / EN de la cabecera.

   - Son enlaces a `?lang=…` que conservan el resto de parámetros (por
     ejemplo, los de una campaña): sin JavaScript también cambian el idioma
     de esa carga (proxy.ts). Con JavaScript, el clic cambia el idioma al
     momento, guarda la preferencia en la cookie y quita `?lang` de la
     dirección (LangProvider › setLang), así que recargar conserva la
     elección. También al pulsar el idioma que ya está activo: si llegó por
     un enlace con `?lang`, así queda guardado.
   - El activo no depende solo del color: lleva subrayado y `aria-current`.
   - El nombre accesible empieza por la etiqueta visible y añade el nombre
     del idioma en su propia lengua («ES, Español»), como pide WCAG 2.5.3; el
     enlace lleva `lang`, así que el lector usa la voz de ese idioma. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  const params = useSearchParams();

  const hrefFor = (code: Lang) => {
    const next = new URLSearchParams(params.toString());
    next.set(LANG_PARAM, code);
    return `?${next.toString()}`;
  };

  return (
    <div role="group" aria-label={t.nav.language} className={cn("flex items-center", className)}>
      {LANGS.map((code, i) => {
        const active = code === lang;
        return (
          <span key={code} className="flex items-center">
            {i > 0 ? (
              <span aria-hidden="true" className="text-label text-subtle-foreground select-none">
                /
              </span>
            ) : null}
            <a
              href={hrefFor(code)}
              lang={code}
              hrefLang={code}
              aria-current={active ? "true" : undefined}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                setLang(code);
              }}
              className={cn(
                "inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-2 text-label",
                "underline-offset-[0.45em] transition-colors duration-150 ease-out",
                active
                  ? "text-accent underline decoration-2"
                  : "text-muted-foreground no-underline hover:text-accent-hover",
              )}
            >
              {code.toUpperCase()}
              <span className="sr-only">, {t.languages[code]}</span>
            </a>
          </span>
        );
      })}
    </div>
  );
}
