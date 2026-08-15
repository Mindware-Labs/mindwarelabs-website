"use client";

import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { BrainModel, CAMERA } from "./BrainModel";

export default function BrainCanvas({
  scrollRotation,
  scrollProgress,
}: {
  scrollRotation: MotionValue<number>;
  scrollProgress: MotionValue<number>;
}) {
  /* Solo se monta con ssr:false, así que window ya existe en el primer render
     y frameloop puede decidirse antes de crear el contexto WebGL. */
  const [reducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  return (
    <Canvas
      dpr={[1, 2]}
      /* Cámara casi ortográfica: encuadre y racional en CAMERA (BrainModel).
         Con la cámara cerca, la perspectiva hinchaba la mitad delantera de la
         nube y el giro descentraba el cerebro respecto al anillo. */
      camera={{
        position: [0, 0, CAMERA.z],
        fov: CAMERA.fov,
        near: CAMERA.near,
        far: CAMERA.far,
      }}
      /* El material es propio y no reacciona a luces, así que no hay ninguna
         en la escena: todo el modelado de luz vive en el shader. */
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
      frameloop={reducedMotion ? "demand" : "always"}
    >
      <Suspense fallback={null}>
        <BrainModel
          scrollRotation={scrollRotation}
          scrollProgress={scrollProgress}
          reducedMotion={reducedMotion}
        />
      </Suspense>
    </Canvas>
  );
}
