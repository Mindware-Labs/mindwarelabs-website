"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { TrendingUp, Clock, CheckCircle2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLang } from "@/components/LangProvider";
import { revealSpring } from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";
import CountUp from "@/components/CountUp";

const metricIcons: LucideIcon[][] = [
  [TrendingUp, CheckCircle2],
  [Clock, TrendingUp],
  [CheckCircle2, TrendingUp],
];

function ProjectCard({
  index,
  category,
  title,
  tag,
  problem,
  solution,
  metrics,
  problemLabel,
  solutionLabel,
}: {
  index: number;
  category: string;
  title: string;
  tag: string;
  problem: string;
  solution: string;
  metrics: { value: string; label: string }[];
  problemLabel: string;
  solutionLabel: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const icons = metricIcons[index] ?? [TrendingUp, TrendingUp];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ ...revealSpring, delay: index * 0.1 }}
      className="h-full"
    >
      <TiltCard className="h-full rounded-2xl" intensity={4} glare="rgba(255,255,255,0.08)">
        {/* Borde degradado p-px */}
        <div className="h-full rounded-2xl bg-gradient-to-b from-white/20 via-white/8 to-white/5 p-px shadow-xl shadow-black/10 group-hover:shadow-2xl group-hover:shadow-black/20 transition-shadow duration-300">
          <div className="relative h-full rounded-[calc(1rem-1px)] bg-[#46205A]/80 backdrop-blur-sm p-8 flex flex-col overflow-hidden">
            {/* Hairline superior */}
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
            />
            {/* Índice fantasma */}
            <span
              aria-hidden
              className="pointer-events-none absolute -right-3 -top-5 text-[6rem] font-bold leading-none tracking-tight text-white/[0.04] select-none"
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            <div className="relative flex items-center justify-between mb-5">
              <span className="text-[10px] font-bold text-[#AD74C3] uppercase tracking-widest">{category}</span>
              <span className="text-[10px] px-3 py-1.5 rounded-full bg-white/8 ring-1 ring-white/10 text-white/60 font-medium">{tag}</span>
            </div>

            <h3 className="relative text-xl font-bold text-white mb-6">{title}</h3>

            <div className="relative space-y-4 flex-1">
              <div className="rounded-xl bg-rose-400/[0.07] ring-1 ring-rose-400/15 p-3.5">
                <span className="text-[10px] font-bold text-rose-300/90 uppercase tracking-widest">{problemLabel}</span>
                <p className="text-white/55 text-sm mt-1.5 leading-relaxed">{problem}</p>
              </div>
              <div className="pl-3.5 border-l-2 border-[#AD74C3]/60">
                <span className="text-[10px] font-bold text-[#AD74C3] uppercase tracking-widest">{solutionLabel}</span>
                <p className="text-white/75 text-sm mt-1.5 leading-relaxed">{solution}</p>
              </div>
            </div>

            <div className="relative grid grid-cols-2 divide-x divide-white/10 mt-8 pt-6 border-t border-white/10">
              {metrics.map((metric, mi) => {
                const Icon = icons[mi];
                return (
                  <div
                    key={metric.label}
                    className={`flex items-center gap-2.5 ${mi === 1 ? "pl-5" : "pr-2"}`}
                  >
                    <Icon className="w-4 h-4 text-[#AD74C3] shrink-0" />
                    <div>
                      <div className="text-lg font-bold text-white leading-none tabular-nums">
                        <CountUp value={metric.value} inView={inView} delay={0.45 + mi * 0.1} duration={1.1} />
                      </div>
                      <div className="text-white/40 text-[11px] mt-1 leading-snug">{metric.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
}

export default function ProjectsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const { t } = useLang();
  const p = t.projects;

  return (
    <section id="projects" className="relative py-24 px-6 bg-[#522566] overflow-hidden">
      {/* Retícula técnica con desvanecido vertical */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(173,116,195,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(173,116,195,0.6) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage:
            "linear-gradient(to bottom, transparent, black 18%, black 82%, transparent)",
        }}
      />
      {/* Ambient blobs */}
      <div
        aria-hidden
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#AD74C3]/10 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#3D1A4E]/60 blur-3xl pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 25 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={revealSpring}
          className="mb-12"
        >
          <span className="text-[11px] md:text-xs font-bold text-[#AD74C3] uppercase tracking-[0.22em]">{p.eyebrow}</span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mt-3 mb-3 leading-tight tracking-tight">
            {p.heading1}{" "}
            <span className="text-shimmer bg-[linear-gradient(90deg,#D9B8E6,#AD74C3,#D9B8E6)] bg-clip-text text-transparent">
              {p.heading2}
            </span>
          </h2>
          <p className="text-white/50 text-base max-w-lg">{p.sub}</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {p.items.map((project, i) => (
            <ProjectCard
              key={i}
              index={i}
              category={project.category}
              title={project.title}
              tag={project.tag}
              problem={project.problem}
              solution={project.solution}
              metrics={project.metrics}
              problemLabel={p.problem}
              solutionLabel={p.solution}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
