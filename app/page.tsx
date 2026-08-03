import MotionProvider from "@/components/MotionProvider";
import ComingSoon from "@/components/ComingSoon";

/* El sitio completo no está abierto al público todavía: vive en /preview
   (sin enlaces y con noindex) hasta que se decida lanzarlo. */
export default function Home() {
  return (
    <MotionProvider>
      <ComingSoon />
    </MotionProvider>
  );
}
