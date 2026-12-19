import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { LoaderCircle } from "lucide-react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/* Alineado con DESIGN.md › Components › Buttons.
   - Primario en tinta: la acción principal de las vistas sin acción de
     conversión, una por vista.
   - Secundario en morado de marca: sólido (`secondary`) o suave (`soft`,
     tinte morado con texto morado). La acción de conversión (agendar la
     llamada) va en `secondary` y es la única acción sólida de su vista. El
     morado nunca va en el primario.
   - Todas las variantes llevan un borde de 1px (transparente si no se ve),
     así que a igual tamaño miden lo mismo.
   - Tamaños: el relleno horizontal es ~0.4 × el alto y se recorta 4px del
     lado de un icono, para que el bloque se vea centrado. */

/* Deshabilitado sin opacidad: tonos propios que se leen como inactivos y
   siguen siendo legibles. `not-aria-busy` deja que un botón cargando conserve
   su color aunque esté deshabilitado. */
const DISABLED_FILLED =
  "disabled:not-aria-busy:border-transparent disabled:not-aria-busy:bg-muted disabled:not-aria-busy:text-subtle-foreground aria-disabled:border-transparent aria-disabled:bg-muted aria-disabled:text-subtle-foreground"
const DISABLED_QUIET =
  "disabled:not-aria-busy:border-border disabled:not-aria-busy:bg-transparent disabled:not-aria-busy:text-subtle-foreground aria-disabled:border-border aria-disabled:bg-transparent aria-disabled:text-subtle-foreground"
const DISABLED_BARE =
  "disabled:not-aria-busy:bg-transparent disabled:not-aria-busy:text-subtle-foreground aria-disabled:bg-transparent aria-disabled:text-subtle-foreground"

/* Pulsación: 0.97 en 150ms, solo si el usuario no pidió menos movimiento. */
const PRESS = "motion-safe:active:not-aria-[haspopup]:scale-[0.97]"

const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding font-medium whitespace-nowrap select-none",
    "transition-[background-color,border-color,color,text-decoration-color,scale] duration-150 ease-out",
    /* outline-solid explícito: sin él, el estilo del contorno queda en none. */
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring",
    "disabled:pointer-events-none aria-disabled:pointer-events-none",
    "aria-invalid:border-error aria-invalid:ring-3 aria-invalid:ring-error/20",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "[&_[data-icon=inline-end]]:transition-[translate] [&_[data-icon=inline-end]]:duration-150 [&_[data-icon=inline-end]]:ease-out motion-safe:hover:[&_[data-icon=inline-end]]:translate-x-0.5",
  ],
  {
    variants: {
      variant: {
        default: cn(
          "bg-primary text-primary-foreground hover:bg-primary-hover",
          PRESS,
          DISABLED_FILLED
        ),
        secondary: cn(
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover aria-expanded:bg-secondary-hover",
          PRESS,
          DISABLED_FILLED
        ),
        soft: cn(
          "border-secondary-border bg-secondary-soft text-secondary-soft-foreground hover:border-secondary-border-hover hover:bg-secondary-soft-hover aria-expanded:bg-secondary-soft-hover",
          PRESS,
          DISABLED_FILLED
        ),
        outline: cn(
          "border-border-strong bg-transparent text-foreground hover:bg-foreground/6 aria-expanded:bg-foreground/6",
          PRESS,
          DISABLED_QUIET
        ),
        ghost: cn(
          "bg-transparent text-foreground hover:bg-foreground/6 aria-expanded:bg-foreground/6",
          PRESS,
          DISABLED_BARE
        ),
        destructive: cn(
          "border-error-border bg-transparent text-error hover:bg-error/8",
          PRESS,
          DISABLED_QUIET
        ),
        link: cn(
          "rounded-sm bg-transparent text-foreground underline decoration-accent decoration-1 underline-offset-4 hover:text-accent",
          "disabled:not-aria-busy:text-subtle-foreground disabled:not-aria-busy:decoration-border-strong aria-disabled:text-subtle-foreground aria-disabled:decoration-border-strong"
        ),
      },
      size: {
        xs: "h-7 gap-1 rounded-md px-2.5 text-caption font-medium has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-1.5 px-3.5 text-body-sm font-medium has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        default:
          "h-11 gap-2 px-4.5 text-label has-data-[icon=inline-end]:pr-3.5 has-data-[icon=inline-start]:pl-3.5",
        lg: "h-13 gap-2.5 px-5.5 text-body font-medium has-data-[icon=inline-end]:pr-4.5 has-data-[icon=inline-start]:pl-4.5 [&_svg:not([class*='size-'])]:size-4.5",
        "icon-xs": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9",
        icon: "size-11",
        "icon-lg": "size-13 [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
    /* El enlace es texto: sin alto ni relleno de botón en ningún tamaño. */
    compoundVariants: [
      {
        variant: "link",
        className:
          "h-auto px-0 has-data-[icon=inline-end]:pr-0 has-data-[icon=inline-start]:pl-0",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/* `loading` mantiene el ancho: oculta el contenido, centra un indicador
   encima, deshabilita el botón y marca aria-busy. No aplica con asChild. */
function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }) {
  const classes = cn(buttonVariants({ variant, size, className }))

  if (asChild) {
    return (
      <Slot.Root
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={classes}
        {...props}
      >
        {children}
      </Slot.Root>
    )
  }

  return (
    <button
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={classes}
      aria-busy={loading || undefined}
      {...props}
      disabled={props.disabled || loading}
    >
      <span data-slot="button-content" className={cn("contents", loading && "invisible")}>
        {children}
      </span>
      {loading ? (
        <LoaderCircle aria-hidden="true" className="absolute inset-0 m-auto animate-spin" />
      ) : null}
    </button>
  )
}

export { Button, buttonVariants }
