import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Trash2 } from "lucide-react";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
  { token: "primary", swatch: "bg-primary", note: "Botón principal (vistas sin la llamada)" },
  { token: "primary-hover", swatch: "bg-primary-hover", note: "Hover del botón principal" },
  { token: "secondary", swatch: "bg-secondary", note: "Agendar la llamada y secundarias (morado)" },
  { token: "secondary-hover", swatch: "bg-secondary-hover", note: "Hover del secundario" },
  { token: "secondary-soft", swatch: "bg-secondary-soft", note: "Secundario suave, seleccionados" },
  { token: "accent", swatch: "bg-accent", note: "Morado de texto y marcas finas" },
  { token: "border", swatch: "bg-border", note: "Borde por defecto" },
  { token: "border-strong", swatch: "bg-border-strong", note: "Borde con más peso" },
  { token: "input", swatch: "bg-input", note: "Borde de campos (≥3:1)" },
];

const TEXTS = [
  { token: "foreground", cls: "text-foreground", note: "Texto principal" },
  { token: "muted-foreground", cls: "text-muted-foreground", note: "Texto secundario" },
  { token: "subtle-foreground", cls: "text-subtle-foreground", note: "Placeholder y notas" },
  { token: "accent", cls: "text-accent", note: "Texto morado, enlaces en hover" },
];

/* Copy de ejemplo para el muestrario: mensajes del flujo de contacto, sin
   cifras ni promesas que no estén en lib/translations.ts. */
const STATES = [
  {
    variant: "success",
    name: "Éxito",
    title: "Mensaje enviado",
    body: "Recibimos tu mensaje. Te escribiremos al correo que indicaste.",
  },
  {
    variant: "warning",
    name: "Alerta",
    title: "Falta un dato",
    body: "Indica el tamaño aproximado de tu equipo para preparar mejor la llamada.",
  },
  {
    variant: "error",
    name: "Error",
    title: "No se pudo enviar el mensaje",
    body: "Revisa tu conexión e inténtalo de nuevo.",
  },
  {
    variant: "info",
    name: "Información",
    title: "Llamada de descubrimiento",
    body: `${es.cta.fine}.`,
  },
] as const;

/* La etiqueta de agendar va en el secundario: la acción de conversión es el
   morado sólido (DESIGN.md › Buttons). El primario lleva una etiqueta neutra. */
const BUTTON_ROWS = [
  { variant: "default", name: "Primario", label: "Continuar" },
  { variant: "secondary", name: "Secundario", label: es.nav.cta },
  { variant: "soft", name: "Secundario suave", label: "Saber más" },
  { variant: "outline", name: "Contorno", label: "Contactar" },
  { variant: "ghost", name: "Fantasma", label: "Cancelar" },
  { variant: "destructive", name: "Destructivo", label: "Eliminar" },
  { variant: "link", name: "Enlace", label: "Ver detalles" },
] as const;

const BUTTON_SIZES = [
  { size: "sm", name: "Pequeño · 36px" },
  { size: "default", name: "Por defecto · 44px" },
  { size: "lg", name: "Grande · 52px" },
] as const;

/* Estados de interacción forzados con clases, para verlos sin pasar el ratón.
   Las clases repiten las de components/ui/button.tsx. */
const FORCED = {
  hover: {
    default: "bg-primary-hover",
    secondary: "bg-secondary-hover",
    outline: "bg-foreground/6",
  },
  focus: "outline-2 outline-offset-2 outline-solid outline-ring",
  pressed: "scale-[0.97]",
} as const;
const STATE_ROWS = [
  { variant: "default", name: "Primario", label: "Continue" },
  { variant: "secondary", name: "Secundario", label: en.nav.cta },
  { variant: "outline", name: "Contorno", label: "Contact" },
] as const;

const TYPE_ROLES = [
  { role: "display", cls: "font-display text-display", spec: "Space Grotesk 500 · 40→60px (tope 64) · 1.02 · −0.04em", sample: `${es.hero.headline} ${es.hero.headlineRest}` },
  { role: "headline", cls: "font-display text-headline", spec: "Space Grotesk 500 · 30→52px · 1.08 · −0.03em", sample: `${en.services.heading1} ${en.services.heading2}` },
  { role: "title", cls: "font-display text-title", spec: "Space Grotesk 500 · 21→28px · 1.22 · −0.02em", sample: es.services.items[2].title },
  { role: "lead", cls: "text-lead", spec: "Space Grotesk 400 · 18→21px · 1.5 · −0.01em", sample: es.hero.lead },
  { role: "body", cls: "text-body", spec: "Space Grotesk 400 · 16px · 1.6 · −0.005em", sample: en.process.steps[0].description },
  { role: "body-sm", cls: "text-body-sm", spec: "Space Grotesk 400 · 14px · 1.55", sample: es.process.steps[1].description },
  { role: "label", cls: "text-label", spec: "Space Grotesk 500 · 15px · 1.25", sample: `${en.nav.cta} · ${es.nav.cta}` },
  { role: "caption", cls: "text-caption text-muted-foreground", spec: "Space Grotesk 400 · 13px · 1.45", sample: es.cta.fine },
  /* Datos reales: los contrastes medidos de DESIGN.md › Contraste verificado. */
  { role: "data", cls: "text-data", spec: "Space Mono 400 · 14px · 1.5 · cifras tabulares", sample: "foreground 17.0:1 · muted-foreground 7.2:1 · subtle-foreground 5.1:1 · input 3.1:1" },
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
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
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
        <p className="mt-2 max-w-text text-body-sm text-muted-foreground">
          Fondo apenas teñido, borde del mismo matiz y el color pleno solo en el icono. Cada estado
          tiene su forma de icono; información es neutra.
        </p>
        <div className="mt-6 grid gap-grid sm:grid-cols-2">
          {STATES.map((s) => (
            <div key={s.variant}>
              <p className="mb-2 flex items-baseline gap-2 text-caption">
                <span className="font-medium text-foreground">{s.name}</span>
                <code className="text-subtle-foreground">variant=&quot;{s.variant}&quot;</code>
              </p>
              <Alert variant={s.variant}>
                <AlertTitle>{s.title}</AlertTitle>
                <AlertDescription>{s.body}</AlertDescription>
              </Alert>
            </div>
          ))}
        </div>
        <p className="mt-8 mb-2 text-caption font-medium text-foreground">Con acciones</p>
        <Alert variant="error" className="max-w-2xl">
          <AlertTitle>No se pudo enviar el mensaje</AlertTitle>
          <AlertDescription>Revisa tu conexión e inténtalo de nuevo.</AlertDescription>
          <AlertActions>
            <Button size="sm">Reintentar</Button>
            <Button size="sm" variant="ghost">
              Cancelar
            </Button>
          </AlertActions>
        </Alert>
      </div>

      <div className="lg:col-span-2">
        <h3 className="text-title">Controles</h3>
        <p className="mt-2 max-w-text text-body-sm text-muted-foreground">
          Agendar la llamada, la acción de conversión, va en el secundario (el morado sólido) y es la
          única acción sólida de su vista. En las vistas sin esa acción, el primario en tinta es el
          botón principal. Mismo radio, mismo borde de 1px y relleno proporcional al alto en los tres
          tamaños.
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="-mx-3 border-separate border-spacing-x-3 border-spacing-y-3 text-left">
            <thead>
              <tr>
                <th scope="col" className="text-caption font-normal text-subtle-foreground">
                  Variante
                </th>
                {BUTTON_SIZES.map((z) => (
                  <th key={z.size} scope="col" className="text-caption font-normal text-subtle-foreground">
                    {z.name}
                  </th>
                ))}
                <th scope="col" className="text-caption font-normal text-subtle-foreground">
                  Deshabilitado
                </th>
              </tr>
            </thead>
            <tbody>
              {BUTTON_ROWS.map((r) => (
                <tr key={r.variant}>
                  <th scope="row" className="pr-4 text-caption font-medium text-foreground">
                    {r.name}
                  </th>
                  {BUTTON_SIZES.map((z) => (
                    <td key={z.size}>
                      <Button variant={r.variant} size={z.size}>
                        {r.label}
                      </Button>
                    </td>
                  ))}
                  <td>
                    <Button variant={r.variant} disabled>
                      {r.label}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h4 className="mt-10 text-label">Interacción</h4>
        <div className="mt-4 overflow-x-auto">
          <table className="-mx-3 border-separate border-spacing-x-3 border-spacing-y-3 text-left">
            <thead>
              <tr>
                <th scope="col" className="text-caption font-normal text-subtle-foreground">
                  Variante
                </th>
                {["Reposo", "Hover", "Foco", "Pulsado", "Cargando"].map((h) => (
                  <th key={h} scope="col" className="text-caption font-normal text-subtle-foreground">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STATE_ROWS.map((r) => (
                <tr key={r.variant}>
                  <th scope="row" className="pr-4 text-caption font-medium text-foreground">
                    {r.name}
                  </th>
                  <td>
                    <Button variant={r.variant}>{r.label}</Button>
                  </td>
                  <td>
                    <Button variant={r.variant} className={FORCED.hover[r.variant]}>
                      {r.label}
                    </Button>
                  </td>
                  <td>
                    <Button variant={r.variant} className={FORCED.focus}>
                      {r.label}
                    </Button>
                  </td>
                  <td>
                    <Button variant={r.variant} className={FORCED.pressed}>
                      {r.label}
                    </Button>
                  </td>
                  <td>
                    <Button variant={r.variant} loading>
                      {r.label}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h4 className="mt-10 text-label">Con icono</h4>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button>
            Continuar
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
          <Button variant="secondary">
            {en.hero.cta}
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
          <Button variant="destructive">
            <Trash2 data-icon="inline-start" aria-hidden="true" />
            Eliminar
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Siguiente">
            <ArrowRight aria-hidden="true" />
          </Button>
          <Button variant="outline" size="icon" aria-label="Siguiente">
            <ArrowRight aria-hidden="true" />
          </Button>
          <Button variant="outline" size="icon-lg" aria-label="Siguiente">
            <ArrowRight aria-hidden="true" />
          </Button>
          <Button variant="link">
            Ver el proceso
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </div>

        <h4 className="mt-10 text-label">Campos y enlaces</h4>
        <div className="mt-4 grid max-w-xl gap-3 sm:grid-cols-2">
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
          Tinta como color principal; morado de marca como secundario y en la acción de agendar la
          llamada. Solo el hero de la portada y su cabecera usan fondo morado noche y acción lima.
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
          Space Grotesk para todo: titulares, texto, botones y navegación. Space Mono solo para datos,
          medidas y código.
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
                className={`h-24 rounded-md bg-secondary-soft ${i >= 8 ? "hidden lg:block" : i >= 4 ? "hidden md:block" : ""}`}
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
