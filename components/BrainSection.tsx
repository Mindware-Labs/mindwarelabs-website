"use client";

import {
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import dynamic from "next/dynamic";
import { useRef } from "react";

const BrainCanvas = dynamic(() => import("@/components/BrainCanvas"), {
  ssr: false,
  loading: () => null,
});

export default function BrainSection() {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 26,
    mass: 0.7,
  });

  /* Tres vueltas durante el recorrido completo; queda inmóvil para quienes
     hayan solicitado reducir el movimiento en el sistema. */
  const rotation = useTransform(
    smooth,
    [0, 1],
    reducedMotion ? [0, 0] : [0, Math.PI * 6],
  );

  return (
    <section
      id="vertientes"
      ref={ref}
      data-navbar-theme="dark"
      className="relative bg-[#1E0A2E] lg:h-[400svh]"
    >
      <div className="relative lg:sticky lg:top-0 lg:h-[100svh] overflow-hidden flex flex-col justify-center py-20 lg:py-0">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 32% 58% at 35% 55%, rgba(70,104,255,0.10), transparent 72%), radial-gradient(ellipse 32% 58% at 65% 55%, rgba(255,112,67,0.085), transparent 72%), radial-gradient(ellipse 48% 58% at 50% 55%, rgba(173,116,195,0.16), transparent 72%), linear-gradient(180deg, #190725 0%, #100418 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "38px 38px",
            maskImage:
              "radial-gradient(ellipse 80% 70% at 50% 50%, black 35%, transparent 100%)",
          }}
        />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
          <div className="mb-6 lg:mb-8 text-center">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] backdrop-blur-md px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#AD74C3]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B8E6]">
                Nuestra Arquitectura Cognitiva
              </span>
            </span>
            <h2 className="mt-4 text-[clamp(1.5rem,2.6vw,2rem)] font-bold text-white leading-[1.1] tracking-[-0.03em]">
              Plataforma de Servicios de IA Empresarial
            </h2>
          </div>

          {/* Solo el cerebro: la caja cuadrada la manda la altura del
              escenario, así nunca se sale por arriba ni por abajo. */}
          <div className="relative h-auto lg:h-[min(660px,68svh)]">
            {/* La escala 0.92 deja aire entre la nube y el borde del
                escenario; en móvil la caja ya es compacta y va sin escalar. */}
            <div className="relative mx-auto w-full max-w-sm aspect-square lg:absolute lg:inset-0 lg:mx-0 lg:max-w-none lg:aspect-auto lg:flex lg:items-center lg:justify-center lg:scale-[0.92]">
              <div className="h-full w-full lg:h-full lg:w-auto lg:aspect-square">
                <BrainCanvas scrollRotation={rotation} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
