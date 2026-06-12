"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useLang } from "@/components/LangProvider";
import { revealSpring } from "@/components/Reveal";

export default function CTASection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const { t } = useLang();
  const c = t.cta;

  return (
    <section
      id="contact"
      className="relative py-24 px-6 overflow-hidden bg-linear-to-b from-[#F8EDFB] via-[#F8EDFB] to-[#F1E3F7]"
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
      <div className="relative max-w-5xl mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={revealSpring}
          className="relative"
        >
          {/* Glow exterior */}
          <div
            aria-hidden
            className="absolute -inset-3 rounded-3xl bg-[#AD74C3]/20 blur-2xl pointer-events-none"
          />

          {/* Borde degradado p-px con destello cónico que orbita la tarjeta */}
          <div className="relative rounded-2xl p-px overflow-hidden bg-gradient-to-br from-[#AD74C3]/50 via-[#7A3A8E]/25 to-[#AD74C3]/30 shadow-2xl shadow-[#522566]/25">
            <motion.div
              aria-hidden
              animate={{ rotate: 360 }}
              transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-[160%] pointer-events-none"
              style={{
                background:
                  "conic-gradient(from 0deg, transparent 0deg, rgba(217,184,230,0.9) 35deg, transparent 80deg, transparent 180deg, rgba(173,116,195,0.7) 215deg, transparent 260deg)",
              }}
            />
            <div className="relative overflow-hidden rounded-[calc(1rem-1px)]">
              <div className="flex flex-col lg:flex-row min-h-115">

                {/* CTA panel */}
                <div className="relative flex-1 bg-linear-to-br from-[#522566] to-[#7A3A8E] px-8 py-12 lg:px-12 lg:py-14 flex flex-col justify-center">
                  {/* Hairline superior */}
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  />
                  {/* Retícula técnica con desvanecido */}
                  <div
                    aria-hidden
                    className="absolute inset-0 opacity-[0.08] pointer-events-none"
                    style={{
                      backgroundImage:
                        "linear-gradient(rgba(173,116,195,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(173,116,195,0.6) 1px, transparent 1px)",
                      backgroundSize: "36px 36px",
                      maskImage:
                        "linear-gradient(to bottom, transparent, black 25%, black 75%, transparent)",
                    }}
                  />
                  <div className="absolute top-0 left-0 w-64 h-64 bg-[#AD74C3]/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10">
                    <p className="text-[#AD74C3] text-xs font-bold uppercase tracking-[0.22em] mb-4">
                      {c.eyebrow}
                    </p>

                    <h2 className="text-2xl md:text-3xl font-bold text-white leading-tight tracking-tight mb-4">
                      {c.heading1}
                      <br />
                      <span className="text-shimmer bg-[linear-gradient(90deg,#D9B8E6,#AD74C3,#D9B8E6)] bg-clip-text text-transparent">
                        {c.heading2}
                      </span>
                    </h2>

                    <p className="text-white/65 text-base leading-relaxed mb-5">
                      {c.body}
                    </p>

                    <p className="text-white/40 text-sm italic mb-8 border-l-2 border-[#AD74C3]/40 pl-3.5">
                      {c.quote}
                    </p>

                    <motion.a
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 400, damping: 24 }}
                      href="mailto:labsmindware@gmail.com"
                      className="group relative overflow-hidden inline-flex items-center gap-2.5 px-8 py-4 rounded-lg bg-white text-[#522566] font-bold text-base shadow-xl shadow-black/20 hover:shadow-2xl hover:shadow-black/25 transition-shadow duration-300 w-fit"
                    >
                      {/* Barrido de brillo en hover */}
                      <span
                        aria-hidden
                        className="absolute inset-0 -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-[#AD74C3]/20 to-transparent skew-x-12"
                      />
                      <span className="relative">{c.cta}</span>
                      <ArrowRight className="relative w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                    </motion.a>

                    <p className="text-white/25 text-xs mt-4">{c.fine}</p>
                  </div>
                </div>

                {/* Portrait panel */}
                <div className="relative lg:w-72 shrink-0 bg-[#2A0E3F] flex flex-col">
                  {/* Hairline divisoria con el panel CTA */}
                  <span
                    aria-hidden
                    className="hidden lg:block absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-white/15 to-transparent"
                  />
                  <div className="relative flex-1 min-h-80">
                    <Image
                      src="/images/team/sebastian_transparent_background.png"
                      alt={c.name}
                      fill
                      className="object-contain object-bottom"
                      sizes="(max-width: 1024px) 100vw, 288px"
                    />
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 px-6 pb-6 pt-16 bg-linear-to-t from-[#2A0E3F] via-[#2A0E3F]/80 to-transparent">
                    <p className="text-white font-bold text-base leading-tight">{c.name}</p>
                    <p className="text-[#AD74C3] text-xs font-medium mt-0.5">{c.role}</p>
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      </span>
                      <span className="text-white/45 text-xs">{c.available}</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
