"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import dynamic from "next/dynamic";
import { useLang } from "@/components/LangProvider";
import { revealSpring } from "@/components/Reveal";

const BrainCanvas = dynamic(() => import("@/components/BrainCanvas"), {
  ssr: false,
  loading: () => null,
});

/* Titular que se revela palabra por palabra: cada palabra sube desde
   detrás de una máscara overflow-hidden con física spring. */
function StaggeredHeadline({
  lines,
}: {
  lines: { text: string; accent: boolean }[];
}) {
  return (
    <motion.h1
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.055, delayChildren: 0.15 } },
      }}
      className="text-[2.5rem] md:text-[3.25rem] font-bold text-white leading-[1.1] tracking-tight mb-6"
    >
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.text.split(" ").map((word, wi) => (
            <span
              key={wi}
              className="inline-block overflow-hidden align-bottom mr-[0.28em] last:mr-0"
            >
              <motion.span
                variants={{
                  hidden: { y: "115%" },
                  visible: { y: 0, transition: revealSpring },
                }}
                className={`inline-block ${
                  line.accent
                    ? "text-shimmer bg-[linear-gradient(90deg,#D9B8E6,#AD74C3,#D9B8E6)] bg-clip-text text-transparent"
                    : ""
                }`}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </motion.h1>
  );
}

export default function HeroSection() {
  const { t } = useLang();
  const h = t.hero;

  /* Parallax de salida: al hacer scroll el texto y el cerebro se separan
     a velocidades distintas y el conjunto se desvanece. */
  const { scrollY } = useScroll();
  const textY = useTransform(scrollY, [0, 600], [0, 70]);
  const brainY = useTransform(scrollY, [0, 600], [0, 120]);
  const heroOpacity = useTransform(scrollY, [0, 550], [1, 0.25]);

  return (
    <section className="relative flex items-center overflow-hidden bg-linear-to-br from-[#3D1A4E] via-[#522566] to-[#7A3A8E] min-h-[90vh]">
      {/* Blur orbs — respiran lentamente para dar vida al fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 -right-32 w-120 h-120 bg-[#AD74C3]/15 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-0 -left-16 w-80 h-80 bg-[#3D1A4E]/50 rounded-full blur-3xl"
        />
      </div>

      {/* Dot grid con desvanecido hacia los bordes */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.7) 1px, transparent 1px)`,
          backgroundSize: "36px 36px",
          maskImage:
            "radial-gradient(ellipse 90% 80% at 50% 40%, black 40%, transparent 100%)",
        }}
      />

      <motion.div
        style={{ opacity: heroOpacity }}
        className="relative max-w-7xl mx-auto px-6 pt-28 pb-20 md:pt-32 md:pb-24 w-full"
      >
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          {/* Left: Text */}
          <motion.div style={{ y: textY }}>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={revealSpring}
            >
              <span className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/8 backdrop-blur-sm px-4 py-1.5 mb-6">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#AD74C3] opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#AD74C3]" />
                </span>
                <span className="text-[#D9B8E6] text-[11px] md:text-xs font-semibold uppercase tracking-[0.18em]">
                  {h.eyebrow}
                </span>
              </span>
            </motion.div>

            <StaggeredHeadline
              lines={[
                { text: h.line1, accent: false },
                { text: h.line2, accent: false },
                { text: h.line3, accent: true },
                { text: h.line4, accent: true },
              ]}
            />

            <motion.p
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...revealSpring, delay: 0.4 }}
              className="text-base text-white/65 max-w-md mb-9 leading-relaxed"
            >
              {h.sub}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...revealSpring, delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 24 }}
                href="#contact"
                className="group relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-white text-[#522566] font-semibold text-base shadow-lg shadow-black/15 hover:shadow-xl hover:shadow-black/20 transition-shadow duration-300"
              >
                {/* Barrido de brillo en hover */}
                <span
                  aria-hidden
                  className="absolute inset-0 -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-[#AD74C3]/20 to-transparent skew-x-12"
                />
                <span className="relative">{h.ctaPrimary}</span>
                <ArrowRight className="relative w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 24 }}
                href="#services"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg border border-white/25 text-white font-medium text-base hover:bg-white/8 hover:border-white/40 transition-colors duration-300"
              >
                {h.ctaSecondary}
              </motion.a>
            </motion.div>
          </motion.div>

          {/* Right: 3D brain visualization with HUD overlay */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
            style={{ y: brainY }}
            className="hidden md:flex relative items-center justify-center"
          >
            <div className="relative w-full aspect-square max-w-[560px]">
              {/* Soft halo behind the brain — extends slightly past the canvas to envelop the full silhouette */}
              <motion.div
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -inset-4 rounded-full bg-[#AD74C3]/30 blur-3xl"
                aria-hidden
              />

              {/* Anillos concéntricos en rotación lenta — instrumento de ingeniería */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                className="absolute inset-4 rounded-full border border-dashed border-white/[0.08]"
                aria-hidden
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
                className="absolute inset-16 rounded-full border border-white/[0.05]"
                aria-hidden
              />

              {/* 3D Canvas */}
              <div className="absolute inset-0 z-10">
                <BrainCanvas />
              </div>

            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Indicador de scroll — silueta de mouse con punto descendente */}
      <motion.a
        href="#services"
        aria-label="Scroll"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        className="hidden md:flex absolute bottom-16 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-2 group"
      >
        <span className="flex items-start justify-center w-6 h-10 rounded-full border border-white/25 group-hover:border-white/50 transition-colors duration-300 p-1.5">
          <motion.span
            animate={{ y: [0, 14, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-1 h-2 rounded-full bg-[#AD74C3]"
          />
        </span>
      </motion.a>

      {/* Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 56" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full block">
          <path d="M0 56L1440 56L1440 28C1200 56 960 0 720 14C480 28 240 56 0 28L0 56Z" fill="#F8EDFB" />
        </svg>
      </div>
    </section>
  );
}
