import Image from "next/image";
import type { ShapeName } from "./shapes";
import styles from "./matter.module.css";

/* Imagen fija de una forma, capturada de la propia escena. Ocupa el recuadro
   si WebGL o JavaScript no están; con la escena lista no se descarga. */
export function Still({ shape }: { shape: ShapeName }) {
  return <Image src={`/media/matter/${shape}.webp`} alt="" width={720} height={720} unoptimized className={styles.still} />;
}
