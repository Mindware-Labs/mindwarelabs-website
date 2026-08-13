"use client";

import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { BrainModel } from "./BrainModel";

export default function BrainCanvas({
  scrollRotation,
}: {
  scrollRotation: MotionValue<number>;
}) {
  /* Solo se monta con ssr:false, así que window ya existe en el primer render
     y frameloop puede decidirse antes de crear el contexto WebGL. */
  const [reducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 5], fov: 38, near: 0.01, far: 100 }}
      /* El material es propio y no reacciona a luces, así que no hay ninguna
         en la escena: todo el modelado de luz vive en el shader. */
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
      frameloop={reducedMotion ? "demand" : "always"}
    >
      <Suspense fallback={null}>
        <BrainModel
          scrollRotation={scrollRotation}
          reducedMotion={reducedMotion}
        />
      </Suspense>
    </Canvas>
  );
}
