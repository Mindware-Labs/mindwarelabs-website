"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";

/* Cabecera discreta: solo el logo morado, a la izquierda, como enlace a la
   home. No lleva botón de idioma (el idioma se elige por la URL, provisional;
   HERO.md › 5.1) ni botón de acción: la única acción de la vista es la del
   hero. La navegación completa llegará con el resto de secciones. Va a todo el
   ancho, alineada con el hero, y su fondo lo decide la página (`className`). */
export function SiteHeader({ className }: { className?: string }) {
  const { t } = useLang();

  return (
    <header className={className}>
      <div className="flex h-18 items-center px-gutter">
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
      </div>
    </header>
  );
}
