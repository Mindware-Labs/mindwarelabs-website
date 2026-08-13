"use client";

import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { useLang } from "@/components/LangProvider";
import { revealSpring } from "@/components/Reveal";

const DarkMatterBackground = dynamic(
  () => import("@/components/DarkMatterBackground"),
  { ssr: false, loading: () => null },
);

/* Botón magnético: se desplaza hacia el cursor cuando entra en su radio.
   Solo con puntero fino — en táctil no hay hover que seguir y el offset se
   quedaría pegado tras el tap. */
function Magnetic({
  children,
  strength = 0.28,
}: {
  children: React.ReactNode;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  return (
    <motion.span
      ref={ref}
      style={{ x: sx, y: sy }}
      className="inline-block [@media(hover:none)]:!translate-x-0 [@media(hover:none)]:!translate-y-0"
      onPointerMove={(e) => {
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
          return;
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/* Titular revelado palabra por palabra: cada una sube desde detrás de una
   máscara overflow-hidden, con física spring en lugar de easing fijo. */
function StaggeredHeadline({
  lines,
}: {
  lines: { text: string; accent: boolean }[];
}) {
  return (
    <motion.h1
      /* Cada palabra va en su propio inline-block y la separación es margen,
         no un espacio de texto: sin aria-label los lectores de pantalla (y el
         copiar/pegar) leerían "SoftwareBuiltAround". */
      aria-label={lines.map((l) => l.text).join(" ")}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.05, delayChildren: 0.2 } },
      }}
      className="text-[clamp(2.5rem,6.6vw,5.75rem)] font-bold text-white leading-[0.98] tracking-[-0.035em] text-balance"
    >
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.text.split(" ").map((word, wi) => (
            <span
              key={wi}
              className="inline-block overflow-hidden align-bottom mr-[0.24em] last:mr-0"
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

  /* Salida por parallax: al scrollear el contenido se despega del fondo y se
     desvanece antes de que la sección siguiente lo alcance. */
  const { scrollY } = useScroll();
  const contentY = useTransform(scrollY, [0, 700], [0, 130]);
  const contentOpacity = useTransform(scrollY, [0, 480], [1, 0]);
  const bgScale = useTransform(scrollY, [0, 700], [1, 1.08]);

  return (
    <section className="relative isolate min-h-[100svh] flex items-center overflow-hidden bg-[#040209]">
      {/* Campo de materia oscura — WebGL, un solo draw call */}
      <motion.div
        aria-hidden
        style={{ scale: bgScale }}
        className="absolute inset-0 z-0"
      >
        <DarkMatterBackground />
      </motion.div>

      {/* Rejilla técnica muy tenue, desvanecida hacia los bordes */}
      <div
        aria-hidden
        className="absolute inset-0 z-10 opacity-[0.055] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "88px 88px",
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 45%, black 20%, transparent 100%)",
        }}
      />

      {/* Fundido inferior hacia el lila de la sección siguiente. El degradado
          arranca del mismo lila en alpha 0 (y no de `transparent`) para que no
          se cuele un tinte gris al interpolar. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-36 z-10 pointer-events-none bg-gradient-to-b from-[#F8EDFB]/0 to-[#F8EDFB]"
      />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-20 w-full max-w-5xl mx-auto px-6 pt-32 pb-44 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={revealSpring}
        >
          <span className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] backdrop-blur-md px-4 py-1.5 mb-8">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#AD74C3] opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#AD74C3]" />
            </span>
            <span className="text-[#D9B8E6] text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.2em]">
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
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...revealSpring, delay: 0.45 }}
          className="mt-8 mx-auto max-w-xl text-base md:text-[17px] text-white/55 leading-relaxed text-pretty"
        >
          {h.sub}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...revealSpring, delay: 0.55 }}
          className="mt-10 flex flex-col sm:flex-row gap-3 justify-center items-center"
        >
          <Magnetic>
            <a
              href="#contact"
              className="group relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-white text-[#1B0B2E] font-semibold text-[15px] shadow-[0_8px_40px_-8px_rgba(173,116,195,0.6)] hover:shadow-[0_12px_50px_-6px_rgba(173,116,195,0.85)] transition-shadow duration-300"
            >
              {/* Barrido de brillo al pasar el cursor */}
              <span
                aria-hidden
                className="absolute inset-0 -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-[#AD74C3]/25 to-transparent skew-x-12"
              />
              <span className="relative">{h.ctaPrimary}</span>
              <ArrowRight className="relative w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            </a>
          </Magnetic>

          <Magnetic strength={0.18}>
            <a
              href="#services"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-white/18 bg-white/[0.03] backdrop-blur-md text-white/85 font-medium text-[15px] hover:bg-white/[0.08] hover:border-white/35 hover:text-white transition-colors duration-300"
            >
              {h.ctaSecondary}
            </a>
          </Magnetic>
        </motion.div>
      </motion.div>

      {/* Indicador de scroll. Se ancla por encima del fundido: sobre el lila
          claro el borde blanco desaparecería. */}
      <motion.a
        href="#services"
        aria-label="Scroll"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        className="hidden md:flex absolute bottom-40 left-1/2 -translate-x-1/2 z-20 flex-col items-center gap-2 group"
      >
        <span className="flex items-start justify-center w-6 h-10 rounded-full border border-white/20 group-hover:border-white/45 transition-colors duration-300 p-1.5">
          <motion.span
            animate={{ y: [0, 14, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-1 h-2 rounded-full bg-[#AD74C3]"
          />
        </span>
      </motion.a>
    </section>
  );
}
