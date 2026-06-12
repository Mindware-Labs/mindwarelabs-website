"use client";

import { motion } from "framer-motion";
import { TrendingDown, Lightbulb } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import TiltCard from "@/components/TiltCard";
import { revealSpring } from "@/components/Reveal";

type Props = {
  Icon: LucideIcon;
  title: string;
  problem: string;
  solution: string;
  theProblem: string;
  ourApproach: string;
  index: number;
  inView: boolean;
};

export default function ServiceCard({
  Icon,
  title,
  problem,
  solution,
  theProblem,
  ourApproach,
  index,
  inView,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ ...revealSpring, delay: index * 0.08 }}
      className="relative h-full"
    >
      <TiltCard className="h-full rounded-2xl" intensity={5}>
        {/* Borde degradado p-px */}
        <div className="h-full rounded-2xl bg-gradient-to-b from-[#AD74C3]/35 via-[#EADFF0] to-[#EADFF0]/60 p-px shadow-[0_4px_24px_-8px_rgba(82,37,102,0.12)] group-hover:shadow-[0_16px_44px_-12px_rgba(82,37,102,0.28)] transition-shadow duration-300">
          <div className="relative h-full rounded-[calc(1rem-1px)] bg-white/90 backdrop-blur-md p-6 flex flex-col overflow-hidden">
            {/* Hairline superior */}
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
            />
            {/* Marca de agua del icono */}
            <Icon
              aria-hidden
              strokeWidth={1}
              className="pointer-events-none absolute -right-6 -top-6 w-28 h-28 text-[#7A3A8E]/[0.05] group-hover:text-[#7A3A8E]/[0.09] group-hover:rotate-6 transition-all duration-500"
            />

            {/* Icon */}
            <div className="relative mb-5">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#7A3A8E] to-[#522566] shadow-lg shadow-[#7A3A8E]/25 group-hover:scale-110 group-hover:shadow-[#7A3A8E]/40 transition-all duration-300">
                <Icon className="w-5 h-5 text-[#EADFF0]" strokeWidth={2} />
              </div>
            </div>

            {/* Title */}
            <h3 className="relative text-lg font-bold tracking-tight leading-snug mb-5 text-[#1B0A24]">
              {title}
            </h3>

            {/* Problem block — el dolor, en caja coral */}
            <div className="relative rounded-xl bg-[#D14D7A]/[0.06] ring-1 ring-[#D14D7A]/15 p-3.5">
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D14D7A]">
                <TrendingDown aria-hidden className="w-3.5 h-3.5" />
                {theProblem}
              </span>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-gray-600">
                {problem}
              </p>
            </div>

            {/* Approach block — la solución, con acento de marca */}
            <div className="relative mt-4 pl-3.5 border-l-2 border-[#AD74C3]/50 flex-1">
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A3A8E]">
                <Lightbulb aria-hidden className="w-3.5 h-3.5" />
                {ourApproach}
              </span>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-gray-700">
                {solution}
              </p>
            </div>
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
}
