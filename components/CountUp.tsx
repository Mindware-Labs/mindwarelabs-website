"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";

/**
 * Anima el número contenido en valores como "50+", "98%", "3×" o "$180K",
 * conservando prefijo y sufijo. Si no hay número, renderiza el valor tal cual.
 */
export default function CountUp({
  value,
  inView,
  delay = 0,
  duration = 1.4,
}: {
  value: string;
  inView: boolean;
  delay?: number;
  duration?: number;
}) {
  const match = value.match(/^([^\d]*)(\d+)(.*)$/);
  const target = match ? parseInt(match[2], 10) : 0;

  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v).toString());

  useEffect(() => {
    if (!inView || !match) return;
    const controls = animate(mv, target, {
      delay,
      duration,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, target, delay, duration]);

  if (!match) return <span>{value}</span>;

  return (
    <span className="tabular-nums">
      {match[1]}
      <motion.span>{rounded}</motion.span>
      {match[3]}
    </span>
  );
}
