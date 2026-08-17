"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { useLang } from "@/components/LangProvider";
import AtlasBackdrop from "@/components/AtlasBackdrop";
import AtlasStatic from "@/components/AtlasStatic";
import AtlasWalk from "@/components/AtlasWalk";

/* ─────────────────────────────────────────────────────────────────────────
   Atlas de capacidades.

   La sección no presenta seis servicios al lado de un cerebro: presenta UN
   cerebro que se abre pieza a pieza. Al bajar, la sección se fija en pantalla
   y el scroll deja de mover la página para mover el recorrido: cada capacidad
   sale del volumen, viaja hasta el corredor, toma su color y presenta su
   párrafo — y solo el suyo. Cuando termina vuelve a su sitio y sale la
   siguiente. Al final vuelven las seis y el cerebro se recompone con los seis
   acentos dentro.

   La versión anterior enseñaba las seis piezas y los seis textos a la vez.
   Estaba bien construida y era demasiado de golpe: dieciocho párrafos
   compitiendo por la misma mirada. Esa lectura no se ha tirado —vive en
   AtlasStatic— porque es exactamente lo que hay que servir a quien pide menos
   movimiento: un recorrido paso a paso es, por definición, movimiento atado al
   scroll, y ahí lo correcto no es degradarlo sino ofrecer la otra lectura
   entera.
   ───────────────────────────────────────────────────────────────────────── */

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return isDesktop;
}

export default function AtlasSection() {
  const { t } = useLang();
  const copy = t.services;
  const reducedMotion = useReducedMotion() ?? false;
  const isDesktop = useIsDesktop();

  return (
    <section
      id="vertientes"
      data-navbar-theme="dark"
      className="relative bg-[#0d0214]"
    >
      {reducedMotion ? (
        <div className="relative">
          <AtlasBackdrop />
          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-14 sm:px-6 sm:py-16 xl:py-20">
            {/* Cabecera desalineada: el titular manda a la izquierda y la
                entradilla cuelga a la derecha, apoyada en la última línea. Un
                bloque centrado con max-w-2xl es la maqueta por defecto de
                cualquier sitio. */}
            <header className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-8">
              <div className="lg:col-span-7">
                {/* Mismo tratamiento que en el recorrido: el rótulo de
                    disciplina es la primera línea del titular y no una etiqueta
                    en versalitas encima de él. */}
                <h2 className="text-[clamp(1.85rem,4vw,3rem)] font-semibold leading-[0.99] tracking-[-0.045em] text-white">
                  <span className="mb-3 block text-[clamp(0.9375rem,1.5vw,1.125rem)] font-medium leading-[1.35] tracking-[-0.01em] text-white/55">
                    {copy.eyebrow}
                  </span>
                  <span className="block">{copy.heading1}</span>
                  <span className="block bg-gradient-to-r from-[#D9B8E6] via-[#AD74C3] to-[#C8F4FF] bg-clip-text text-transparent">
                    {copy.heading2}
                  </span>
                </h2>
              </div>
              <p className="mt-4 max-w-xl text-sm leading-[1.55] text-white/50 lg:col-span-5 lg:mt-0 lg:pb-1">
                {copy.sub}
              </p>
            </header>

            <AtlasStatic copy={copy} isDesktop={isDesktop} />
          </div>
        </div>
      ) : (
        <AtlasWalk copy={copy} isDesktop={isDesktop} />
      )}
    </section>
  );
}
