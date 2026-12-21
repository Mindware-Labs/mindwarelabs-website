import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import heroStyles from "@/components/home/hero.module.css";
import { HomeHero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/home/SiteHeader";
import { SinapsisCta, SinapsisNav } from "./sinapsis/Sinapsis";
import { BrainVisual } from "./brain/BrainVisual";
import { NodeField } from "./NodeField";
import RefactorHero from "./refactor/RefactorHero";
import RefactorNavbar from "./refactor/RefactorNavbar";
import { SwitcherDock } from "./SwitcherDock";
import styles from "./fondo.module.css";

/* Banco de trabajo del fondo del hero, solo en desarrollo (`next dev`): en un
   build de producción responde 404. Usa el mismo escenario que la portada
   (`.home-hero` + `styles.stage`) y monta encima la cabecera y el hero reales.
   Parámetros: `?v=` elige la variante (sin él, Luz de marca), `?contenido=0`
   deja solo el fondo,
   `?visual=0` oculta el visual del hero y `?ui=0` oculta el selector
   para capturas limpias.

   La variante `refactor` es distinta: no es un fondo para este hero sino el
   hero completo de la rama `refactor` (ciruela con el haz enfocado en WebGL),
   como referencia de comparación. Monta su propia navbar, titular y acciones
   en lugar de la cabecera nueva, y `?visual=` no le afecta.

   La barra y el CTA son los de Sinapsis (./sinapsis): nodos sobre una
   fibra e impulsos que la recorren, y el botón en píldora con su icono
   propio.

   El selector se puede ocultar con su botón «Ocultar» (SwitcherDock). */
export const metadata: Metadata = {
  title: "Fondo del hero",
  robots: { index: false, follow: false },
};

const VARIANTS = [
  { id: "nodos", label: "Nodos" },
  { id: "luz", label: "Luz de marca" },
  { id: "refactor", label: "Hero de refactor" },
] as const;

type VariantId = (typeof VARIANTS)[number]["id"];

const DEFAULT_VARIANT: VariantId = "luz";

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

const VARIANT_CLASS: Record<VariantId, string | undefined> = {
  nodos: styles.nodos,
  luz: styles.luz,
  refactor: undefined,
};

export default async function HeroBackgroundPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();

  const params = await searchParams;
  const variant: VariantId = VARIANTS.find((v) => v.id === params.v)?.id ?? DEFAULT_VARIANT;
  const showUi = params.ui !== "0";
  const showContent = params.contenido !== "0";
  const showVisual = params.visual !== "0";

  const stageClass = cn(styles.variant, VARIANT_CLASS[variant]);
  const nodesWithBrain = variant === "nodos" && showVisual && showContent;
  const backdrop = (
    <>
      {variant === "nodos" && !nodesWithBrain && <NodeField />}
      {variant === "luz" && (
        <div aria-hidden="true" className={styles.luzScene}>
          <div className={styles.luzField}>
            <div className={styles.luzAccent} />
            <div className={styles.luzBeam} />
          </div>
        </div>
      )}
    </>
  );

  /* Conserva los demás parámetros al cambiar de variante o de modo. */
  const href = (next: Record<string, string | undefined>) => {
    const query = new URLSearchParams();
    const merged = {
      v: variant,
      contenido: showContent ? undefined : "0",
      visual: showVisual ? undefined : "0",
      ...next,
    };
    for (const [key, value] of Object.entries(merged)) {
      if (value !== undefined) query.set(key, value);
    }
    return `/fondo?${query.toString()}`;
  };

  const switcher = showUi && (
    <SwitcherDock>
      {VARIANTS.map((v) => (
        <Link
          key={v.id}
          href={href({ v: v.id })}
          aria-current={v.id === variant ? "page" : undefined}
          scroll={false}
        >
          {v.label}
        </Link>
      ))}
      <span className={styles.switcherDivider} aria-hidden="true" />
      <Link
        href={href({ contenido: showContent ? "0" : undefined })}
        aria-pressed={showContent}
        scroll={false}
      >
        Contenido
      </Link>
      <Link
        href={href({ visual: showVisual ? "0" : undefined })}
        aria-pressed={showVisual}
        scroll={false}
      >
        Visual
      </Link>
    </SwitcherDock>
  );

  if (variant === "refactor") {
    return (
      <>
        {showContent && <RefactorNavbar />}
        <main>
          <RefactorHero showContent={showContent} />
        </main>
        {switcher}
      </>
    );
  }

  return (
    <>
      {showContent && <SiteHeader className={heroStyles.opening} navigation={<SinapsisNav />} />}
      <main>
        {showContent ? (
          <HomeHero
            className={cn(stageClass, heroStyles.opening)}
            backdrop={backdrop}
            showVisual={showVisual}
            visual={nodesWithBrain ? (
              <div className={styles.nodosVisual}>
                <NodeField />
                <BrainVisual />
              </div>
            ) : <BrainVisual />}
            action={<SinapsisCta />}
          />
        ) : (
          <div aria-hidden="true" className={cn("home-hero", heroStyles.stage, stageClass)}>
            {backdrop}
          </div>
        )}
      </main>

      {showContent && <script dangerouslySetInnerHTML={{ __html: startOpening }} />}
      {switcher}
    </>
  );
}
