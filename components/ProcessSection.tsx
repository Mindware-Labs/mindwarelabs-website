"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Search, Pencil, Code2, Rocket } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLang } from "@/components/LangProvider";
import { revealSpring } from "@/components/Reveal";

const icons: LucideIcon[] = [Search, Pencil, Code2, Rocket];
const numbers = ["01", "02", "03", "04"];

export default function ProcessSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const { t } = useLang();
  const p = t.process;

  return (
    <section
      id="process"
      className="relative py-24 px-6 overflow-hidden bg-linear-to-b from-[#F1E3F7] via-[#F8EDFB] to-[#F8EDFB]"
    >
      {/* Ambient blobs */}
      <div
        aria-hidden
        className="absolute top-10 -left-24 w-72 h-72 rounded-full bg-[#AD74C3]/15 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden
        className="absolute bottom-0 -right-24 w-80 h-80 rounded-full bg-[#7A3A8E]/10 blur-3xl pointer-events-none"
      />
      <div className="relative max-w-7xl mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 25 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={revealSpring}
          className="mb-14"
        >
          <span className="text-[11px] md:text-xs font-bold text-[#AD74C3] uppercase tracking-[0.22em]">{p.eyebrow}</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-3 mb-3 leading-tight tracking-tight">
            <span className="text-[#1B0A24]">{p.heading1} </span>
            <span className="text-shimmer bg-[linear-gradient(90deg,#AD74C3,#7A3A8E,#AD74C3)] bg-clip-text text-transparent">
              {p.heading2}
            </span>
          </h2>
          <p className="text-gray-500 text-base max-w-lg">{p.sub}</p>
        </motion.div>

        <div className="relative">
          {/* Línea conectora que se dibuja al entrar en vista */}
          <motion.div
            aria-hidden
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : {}}
            transition={{ duration: 1.1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:block absolute top-11 left-[12.5%] right-[12.5%] h-px bg-linear-to-r from-transparent via-[#AD74C3]/40 to-transparent origin-left"
          />

          {/* Pulso que recorre la línea conectora — datos fluyendo entre fases */}
          <motion.span
            aria-hidden
            initial={{ left: "12.5%", opacity: 0 }}
            animate={
              inView
                ? { left: ["12.5%", "86.5%"], opacity: [0, 1, 1, 1, 0] }
                : {}
            }
            transition={{
              duration: 4,
              delay: 1.6,
              repeat: Infinity,
              repeatDelay: 1.2,
              ease: "easeInOut",
            }}
            className="hidden md:block absolute top-11 -mt-[2.5px] w-1.5 h-1.5 rounded-full bg-[#AD74C3] shadow-[0_0_10px_3px_rgba(173,116,195,0.55)]"
          />

          <div className="grid md:grid-cols-4 gap-10">
            {p.steps.map((step, i) => {
              const Icon = icons[i];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 32 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ ...revealSpring, delay: i * 0.13 + 0.1 }}
                  className="relative text-center group"
                >
                  {/* Número fantasma editorial */}
                  <span
                    aria-hidden
                    className="absolute -top-7 left-1/2 -translate-x-1/2 text-[5.5rem] font-bold leading-none tracking-tight text-[#522566]/[0.05] select-none pointer-events-none group-hover:text-[#522566]/[0.08] transition-colors duration-300"
                  >
                    {numbers[i]}
                  </span>

                  <div className="relative z-10 w-22 h-22 mx-auto rounded-full bg-white border-2 border-[#EADFF0] group-hover:border-[#AD74C3]/60 flex flex-col items-center justify-center mb-6 shadow-sm transition-all duration-300 group-hover:shadow-lg group-hover:shadow-[#7A3A8E]/15 group-hover:-translate-y-1">
                    <Icon className="w-6 h-6 text-[#522566] mb-1 group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-[10px] font-bold text-[#AD74C3] tracking-widest tabular-nums">{numbers[i]}</span>
                  </div>
                  <h3 className="relative text-lg font-bold text-[#1B0A24] mb-3">{step.title}</h3>
                  <p className="relative text-gray-500 text-sm leading-relaxed">{step.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
