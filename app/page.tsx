import { HomeHero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/home/SiteHeader";
import heroStyles from "@/components/home/hero.module.css";

/* En una carga en frío, pintar el fondo por primera vez puede consumir la
   entrada entera. Reservamos el primer dibujo para la luz y el logo. El
   resto arranca en el siguiente fotograma, sin esperar a React ni a WebGL.
   En navegación interna y sin JS las animaciones CSS siguen por sí solas. */
const startOpening = `
  requestAnimationFrame(() => {
    const opening = Array.from(document.getElementsByClassName("${heroStyles.opening}"))
      .flatMap(root => root.getAnimations({ subtree: true }))
      .filter(a => a instanceof CSSAnimation && a.effect.getTiming().iterations === 1
        && a.effect.getTiming().delay > 0 && a.playState === "running");
    opening.forEach(a => a.pause());
    requestAnimationFrame(() => {
      opening.forEach(a => { if (a.playState === "paused") a.play(); });
    });
  });
`;

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HomeHero />
        {/* Las secciones de la portada van aquí, después del hero. */}
      </main>
      <script dangerouslySetInnerHTML={{ __html: startOpening }} />
    </>
  );
}
