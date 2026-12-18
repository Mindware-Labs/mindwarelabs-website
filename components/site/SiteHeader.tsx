"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
import { cn } from "@/lib/utils";
import { en, es } from "@/lib/translations";

/* La etiqueta ocupa siempre lo que ocupa la más larga de los dos idiomas. Sin
   esto, al cambiar de idioma el botón cambia de ancho y su texto se desplaza
   bajo el puntero. */
function StableLabel({ label, other }: { label: string; other: string }) {
  return (
    <span className="inline-flex flex-col items-center">
      <span>{label}</span>
      <span aria-hidden="true" className="invisible h-0 overflow-hidden">
        {other}
      </span>
    </span>
  );
}

/* Cabecera discreta: logo e idioma. La única acción de la vista es la del hero;
   la navegación completa llegará con el resto de secciones. Va a todo el ancho,
   alineada con el hero, y su fondo lo decide la página (`className`). */
export function SiteHeader({ className }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  const other = lang === "en" ? "es" : "en";
  const o = other === "en" ? en : es;

  return (
    <header className={className}>
      <div className="flex h-18 items-center justify-between gap-4 px-gutter">
        <Link
          href="/"
          aria-label={t.nav.home}
          className="-mx-2 inline-flex h-11 items-center rounded-lg px-2"
        >
          {/* 81 × 28 es el tamaño pintado: así el srcset no pide el original de
              3400 px. */}
          <Image
            src="/images/logos/logo_transparent_background.png"
            alt=""
            width={81}
            height={28}
            loading="eager"
            className="h-7 w-auto"
          />
        </Link>
        <Button variant="ghost" lang={other} onClick={() => setLang(other)} className={cn("-mr-2")}>
          <StableLabel label={t.nav.switchLang} other={o.nav.switchLang} />
        </Button>
      </div>
    </header>
  );
}
