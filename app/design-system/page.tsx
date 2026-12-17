import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { en, es } from "@/lib/translations";

/* Muestrario del sistema de diseño, solo en desarrollo (`next dev`): en un
   build de producción responde 404. Pinta los tokens reales de
   app/globals.css, así que no puede desincronizarse de ellos; la referencia
   escrita, con valores y reglas, es DESIGN.md. */
export const metadata: Metadata = {
  title: "Sistema de diseño",
  robots: { index: false, follow: false },
};

const INK_STEPS = ["25", "50", "100", "200", "300", "350", "400", "500", "600", "700", "800", "900", "950"];
const PLUM_STEPS = ["50", "100", "200", "300", "400", "500", "700", "900"];

/* Las clases van escritas enteras: Tailwind solo genera las que encuentra
   literalmente en el código. */
const SURFACES = [
  { token: "background", swatch: "bg-background", note: "Fondo de página" },
  { token: "card", swatch: "bg-card", note: "Tarjetas y paneles" },
  { token: "muted", swatch: "bg-muted", note: "Superficie hundida, secciones alternas" },
  { token: "primary", swatch: "bg-primary", note: "Acción principal" },
  { token: "primary-hover", swatch: "bg-primary-hover", note: "Hover de la acción principal" },
  { token: "accent", swatch: "bg-accent", note: "Acento morado" },
  { token: "accent-hover", swatch: "bg-accent-hover", note: "Hover del acento" },
  { token: "accent-soft", swatch: "bg-accent-soft", note: "Tinte de acento" },
  { token: "border", swatch: "bg-border", note: "Borde por defecto" },
  { token: "border-strong", swatch: "bg-border-strong", note: "Borde con más peso" },
  { token: "input", swatch: "bg-input", note: "Borde de campos (≥3:1)" },
  { token: "ring", swatch: "bg-ring", note: "Anillo de foco" },
];

const TEXTS = [
  { token: "foreground", cls: "text-foreground", note: "Texto principal" },
  { token: "muted-foreground", cls: "text-muted-foreground", note: "Texto secundario" },
  { token: "subtle-foreground", cls: "text-subtle-foreground", note: "Placeholder y notas" },
  { token: "accent", cls: "text-accent", note: "Texto de acento, enlaces en hover" },
];

const STATES = [
  { name: "Éxito", box: "border-success-border bg-success-soft", title: "text-success", token: "success" },
  { name: "Alerta", box: "border-warning-border bg-warning-soft", title: "text-warning", token: "warning" },
  { name: "Error", box: "border-error-border bg-error-soft", title: "text-error", token: "error" },
  { name: "Información", box: "border-info-border bg-info-soft", title: "text-info", token: "info" },
];

const TYPE_ROLES = [
  { role: "display", cls: "font-display text-display", spec: "Schibsted Grotesk 650 · 44→88px · 1.0 · −0.035em", sample: `${es.hero.line1} ${es.hero.line2}` },
  { role: "headline", cls: "font-display text-headline", spec: "Schibsted Grotesk 620 · 32→56px · 1.06 · −0.03em", sample: `${en.services.heading1} ${en.services.heading2}` },
  { role: "title", cls: "font-display text-title", spec: "Schibsted Grotesk 600 · 22→30px · 1.2 · −0.02em", sample: es.services.items[2].title },
  { role: "lead", cls: "text-lead", spec: "Inter 400 · 18→21px · 1.55 · −0.011em", sample: es.hero.sub },
  { role: "body", cls: "text-body", spec: "Inter 400 · 16px · 1.625 · −0.006em", sample: en.process.steps[0].description },
  { role: "body-sm", cls: "text-body-sm", spec: "Inter 400 · 14px · 1.57", sample: es.process.steps[1].description },
  { role: "label", cls: "text-label", spec: "Inter 500 · 15px · 1.25", sample: `${en.nav.cta} · ${es.nav.cta}` },
  { role: "caption", cls: "text-caption text-muted-foreground", spec: "Inter 400 · 13px · 1.45", sample: es.cta.fine },
];

const SPACE_STEPS = [
  { name: "1 · 4px", cls: "w-1" },
  { name: "2 · 8px", cls: "w-2" },
  { name: "3 · 12px", cls: "w-3" },
  { name: "4 · 16px", cls: "w-4" },
  { name: "6 · 24px", cls: "w-6" },
  { name: "8 · 32px", cls: "w-8" },
  { name: "12 · 48px", cls: "w-12" },
  { name: "16 · 64px", cls: "w-16" },
  { name: "24 · 96px", cls: "w-24" },
  { name: "32 · 128px", cls: "w-32" },
  { name: "gutter · 20→48px", cls: "w-gutter" },
  { name: "grid · 16→32px", cls: "w-grid" },
  { name: "section-head · 40→64px", cls: "w-section-head" },
  { name: "section · 72→144px", cls: "w-section" },
];

const RADII = [
  { name: "md · 6px", cls: "rounded-md" },
  { name: "lg · 8px", cls: "rounded-lg" },
  { name: "xl · 12px", cls: "rounded-xl" },
  { name: "2xl · 16px", cls: "rounded-2xl" },
  { name: "full", cls: "rounded-full" },
];

function SectionHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-section-head max-w-text">
      <h2 className="text-headline">{title}</h2>
      {children ? <p className="mt-4 text-lead text-muted-foreground">{children}</p> : null}
    </div>
  );
}

function Ramp({ name, steps }: { name: string; steps: string[] }) {
  return (
    <div>
      <h3 className="text-title">{name}</h3>
      <ul className="mt-6 grid grid-cols-4 gap-3 sm:grid-cols-7 lg:grid-cols-13">
        {steps.map((step) => (
          <li key={step}>
            <div
              className="aspect-square rounded-lg border border-border"
              style={{ backgroundColor: `var(--color-${name}-${step})` }}
            />
            <code className="mt-2 block text-caption text-muted-foreground">
              {name}-{step}
            </code>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Se pinta dos veces, en claro y dentro de un tramo `.dark`: el mismo marcado
   cambia de colores porque solo usa roles. */
function RoleBoard() {
  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <div>
        <h3 className="text-title">Superficies y acción</h3>
        <ul className="mt-6 grid grid-cols-2 gap-x-grid gap-y-6 sm:grid-cols-3">
          {SURFACES.map((s) => (
            <li key={s.token}>
              <div className={`h-16 rounded-lg border border-border ${s.swatch}`} />
              <code className="mt-2 block text-caption">{s.token}</code>
              <span className="block text-caption text-muted-foreground">{s.note}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-title">Texto sobre cada superficie</h3>
        <div className="mt-6 grid gap-3">
          {["bg-background", "bg-muted", "bg-card"].map((bg) => (
            <div key={bg} className={`rounded-xl border border-border p-5 ${bg}`}>
              <code className="text-caption text-muted-foreground">{bg}</code>
              <ul className="mt-3 grid gap-1">
                {TEXTS.map((t) => (
                  <li key={t.token} className={`text-body ${t.cls}`}>
                    {t.note} <code className="text-caption">({t.token})</code>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2">
        <h3 className="text-title">Estados</h3>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STATES.map((s) => (
            <div key={s.token} className={`rounded-xl border p-5 ${s.box}`}>
              <p className={`text-label ${s.title}`}>{s.name}</p>
              <p className="mt-1 text-body-sm text-foreground">
                Mensaje de ejemplo con el texto principal.
              </p>
              <code className="mt-2 block text-caption text-muted-foreground">{s.token}</code>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2">
        <h3 className="text-title">Controles</h3>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button>{en.hero.ctaPrimary}</Button>
          <Button variant="accent">Acento</Button>
          <Button variant="secondary">Secundario</Button>
          <Button variant="outline">Contorno</Button>
          <Button variant="ghost">Fantasma</Button>
          <Button variant="destructive">Eliminar</Button>
          <Button variant="link">Enlace</Button>
          <Button disabled>Deshabilitado</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">Pequeño · 36px</Button>
          <Button>Por defecto · 44px</Button>
          <Button size="lg">Grande · 52px</Button>
        </div>
        <div className="mt-6 grid max-w-xl gap-3 sm:grid-cols-2">
          <Input placeholder="nombre@empresa.com" aria-label="Correo de ejemplo" />
          <Input placeholder="Campo con error" aria-label="Campo con error" aria-invalid />
        </div>
        <p className="mt-6 max-w-text text-body">
          Un párrafo con un{" "}
          <a href="#" className="underline decoration-accent hover:text-accent">
            enlace en línea
          </a>{" "}
          dentro del texto, en tinta y con el subrayado de acento.
        </p>
      </div>
    </div>
  );
}

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main>
      <header className="page-container pt-section pb-section-head">
        <h1 className="max-w-text text-display">Sistema de diseño</h1>
        <p className="mt-6 max-w-text text-lead text-muted-foreground">
          Muestrario vivo de los tokens de <code className="text-body">app/globals.css</code>. La
          referencia escrita, con valores y reglas de uso, es <code className="text-body">DESIGN.md</code>.
        </p>
      </header>

      <section className="page-container pb-section">
        <SectionHead title="Color">
          Tinta para todo lo estructural; el morado solo como acento.
        </SectionHead>
        <div className="grid gap-12">
          <Ramp name="ink" steps={INK_STEPS} />
          <Ramp name="plum" steps={PLUM_STEPS} />
        </div>
        <div className="mt-section-head">
          <RoleBoard />
        </div>
      </section>

      <section className="dark py-section">
        <div className="page-container">
          <SectionHead title="Tramo oscuro">
            El mismo marcado dentro de <code className="text-body">className=&quot;dark&quot;</code>: los roles
            se remapean solos.
          </SectionHead>
          <RoleBoard />
        </div>
      </section>

      <section className="page-container py-section">
        <SectionHead title="Tipografía">
          Schibsted Grotesk para display, headline y title; Inter para todo lo demás.
        </SectionHead>
        <ul className="grid gap-10">
          {TYPE_ROLES.map((t) => (
            <li key={t.role} className="grid gap-3 border-t border-border pt-6 lg:grid-cols-[14rem_1fr] lg:gap-grid">
              <div>
                <code className="text-label">{t.role}</code>
                <p className="mt-1 text-caption text-muted-foreground">{t.spec}</p>
              </div>
              <p className={`${t.role.startsWith("body") || t.role === "lead" ? "max-w-text" : "max-w-[60rem]"} ${t.cls}`}>{t.sample}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-muted py-section">
        <div className="page-container">
          <SectionHead title="Espaciado y rejilla">
            Base de 4px. Los cuatro tokens fluidos crecen con el ancho de pantalla.
          </SectionHead>
          <ul className="grid gap-3">
            {SPACE_STEPS.map((s) => (
              <li key={s.name} className="flex items-center gap-4">
                <span className={`h-3 shrink-0 rounded-sm bg-accent ${s.cls}`} />
                <code className="text-caption text-muted-foreground">{s.name}</code>
              </li>
            ))}
          </ul>

          <h3 className="mt-section-head text-title">Rejilla de página</h3>
          <p className="mt-2 text-body-sm text-muted-foreground">
            4 columnas en móvil, 8 desde 768px y 12 desde 1024px.
          </p>
          <div className="page-grid mt-6">
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className={`h-24 rounded-md bg-accent-soft ${i >= 8 ? "hidden lg:block" : i >= 4 ? "hidden md:block" : ""}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="page-container py-section">
        <SectionHead title="Forma y elevación" />
        <div className="flex flex-wrap gap-6">
          {RADII.map((r) => (
            <div key={r.name} className="text-center">
              <div className={`size-20 border border-border-strong bg-muted ${r.cls}`} />
              <code className="mt-2 block text-caption text-muted-foreground">{r.name}</code>
            </div>
          ))}
        </div>
        <div className="mt-12 grid gap-grid sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <p className="text-label">Tarjeta</p>
            <p className="mt-1 text-body-sm text-muted-foreground">Borde, sin sombra.</p>
          </div>
          <div className="rounded-xl bg-popover p-6 shadow-overlay">
            <p className="text-label">Capa flotante</p>
            <p className="mt-1 text-body-sm text-muted-foreground">Sombra overlay, sin borde.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
