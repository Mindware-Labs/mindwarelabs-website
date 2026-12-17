import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RenderBench } from "./_bench/RenderBench";

/* Banco de render del video del hero, solo en desarrollo. Hornea la
   escena 3D a MP4 (H.264) y a pósters WebP dentro del navegador, sin
   servicios ni dependencias nuevas. Escribe en public/media/hero. */
export const metadata: Metadata = {
  title: "Hero · banco de render",
  robots: { index: false, follow: false },
};

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <RenderBench />;
}
