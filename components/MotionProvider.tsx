"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/* Respeta prefers-reduced-motion del sistema en todas las animaciones
   de framer-motion sin tener que condicionarlas una a una. */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
