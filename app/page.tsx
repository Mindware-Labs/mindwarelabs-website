import { HomeHero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/home/SiteHeader";
import heroStyles from "@/components/home/hero.module.css";

/* En frío el navegador puede consumir varios fotogramas antes de mostrar
   la página. Sin Paint Timing o sin JS, la secuencia arranca solo con CSS. */
const startOpening = `
  requestAnimationFrame(() => {
    if (!window.PerformanceObserver?.supportedEntryTypes?.includes("paint")
      || performance.getEntriesByType("paint").length) return;

    const opening = Array.from(document.getElementsByClassName("${heroStyles.opening}"))
      .flatMap(root => root.getAnimations({ subtree: true }))
      .filter(a => a instanceof CSSAnimation && a.effect.getTiming().iterations === 1
        && a.playState === "running");
    if (!opening.length) return;

    const play = () => {
      observer.disconnect();
      clearTimeout(fallback);
      opening.forEach(a => { if (a.playState === "paused") a.play(); });
    };
    const observer = new PerformanceObserver(play);
    observer.observe({ type: "paint", buffered: true });
    const fallback = setTimeout(play, 1500);
    opening.forEach(a => a.pause());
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
