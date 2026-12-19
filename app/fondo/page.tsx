import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import heroStyles from "@/components/home/hero.module.css";
import { HomeHero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/home/SiteHeader";
import { PreviewNavigation } from "./PreviewNavigation";
import { BrandTraces } from "./BrandTraces";
import { BrainVisual } from "./brain/BrainVisual";
import RefactorHero from "./refactor/RefactorHero";
import RefactorNavbar from "./refactor/RefactorNavbar";
import { SwitcherDock } from "./SwitcherDock";
import styles from "./fondo.module.css";

/* Banco de trabajo del fondo del hero, solo en desarrollo (`next dev`): en un
   build de producción responde 404. Usa el mismo escenario que la portada
   (`.home-hero` + `styles.stage`) y monta encima la cabecera y el hero reales.
   Parámetros: `?v=` elige la variante, `?contenido=0` deja solo el fondo,
   `?visual=0` oculta el visual del hero y `?ui=0` oculta el selector
   para capturas limpias.

   La variante `refactor` es distinta: no es un fondo para este hero sino el
   hero completo de la rama `refactor` (ciruela con el haz enfocado en WebGL),
   como referencia de comparación. Monta su propia navbar, titular y acciones
   en lugar de la cabecera nueva, y `?visual=` no le afecta.

   El selector se puede ocultar con su botón «Ocultar» (SwitcherDock). */
export const metadata: Metadata = {
  title: "Fondo del hero",
  robots: { index: false, follow: false },
};

const VARIANTS = [
  { id: "blanco", label: "Blanco" },
  { id: "estudio", label: "B · Estudio" },
  { id: "especificacion", label: "C · Especificación" },
  { id: "pistas", label: "E · Pistas" },
  { id: "nodos", label: "F · Nodos" },
  { id: "luz", label: "G · Luz de marca" },
  { id: "plano", label: "H · Plano de marca" },
  { id: "refactor", label: "Hero de refactor" },
] as const;

type VariantId = (typeof VARIANTS)[number]["id"];

const VARIANT_CLASS: Record<VariantId, string | undefined> = {
  blanco: undefined,
  estudio: styles.estudio,
  especificacion: styles.especificacion,
  pistas: styles.pistas,
  nodos: styles.nodos,
  luz: styles.luz,
  plano: cn(styles.especificacion, styles.plano),
  refactor: undefined,
};

/* Límites de columna del marco: 0, 600, 696 y 1216 sobre 1216. */
const MARK_POSITIONS = ["0%", "49.34%", "57.24%", "100%"];

export default async function HeroBackgroundPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();

  const params = await searchParams;
  const requested = typeof params.v === "string" ? params.v : "blanco";
  const variant: VariantId = VARIANTS.some((v) => v.id === requested)
    ? (requested as VariantId)
    : "blanco";
  const showUi = params.ui !== "0";
  const showContent = params.contenido !== "0";
  const showVisual = params.visual !== "0";

  const stageClass = cn(styles.variant, VARIANT_CLASS[variant]);
  const backdrop = (
    <>
      {(variant === "especificacion" || variant === "plano") && (
        <div aria-hidden="true" className={styles.marks}>
          {MARK_POSITIONS.map((left) => (
            <span key={left} className={styles.mark} style={{ left }} />
          ))}
        </div>
      )}
      {variant === "pistas" && <BrandTraces />}
      {variant === "nodos" && <div aria-hidden="true" className={styles.nodosAccent} />}
      {variant === "luz" && (
        <div aria-hidden="true" className={styles.luzAtmosphere}>
          <div className={styles.luzCaustic} />
        </div>
      )}
      {variant === "plano" && <div aria-hidden="true" className={styles.ruler} />}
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
      {showContent && <SiteHeader navigation={<PreviewNavigation />} />}
      <main>
        {showContent ? (
          <HomeHero
            className={stageClass}
            backdrop={backdrop}
            showVisual={showVisual}
            visual={showVisual ? <BrainVisual /> : undefined}
            previewCta
          />
        ) : (
          <div aria-hidden="true" className={cn("home-hero", heroStyles.stage, stageClass)}>
            {backdrop}
          </div>
        )}
      </main>

      {switcher}
    </>
  );
}
