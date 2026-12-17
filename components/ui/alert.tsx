import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { CircleCheck, Info, OctagonAlert, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

/* Alineado con DESIGN.md › Components › Alerts. Fondo apenas teñido, borde
   suave del mismo matiz y el color pleno solo en el icono. Cada estado tiene
   su forma de icono (círculo con check, triángulo, octógono, círculo con i)
   para que el estado no dependa solo del color. `info` es neutra: el morado
   llega únicamente al icono. */
const alertVariants = cva(
  "relative grid w-full grid-cols-[0_minmax(0,1fr)] items-start rounded-xl border p-4 text-left has-[>svg]:grid-cols-[1.25rem_minmax(0,1fr)] has-[>svg]:gap-x-3 [&>svg]:size-5 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        info: "border-info-border bg-info-soft [&>svg]:text-info",
        success: "border-success-border bg-success-soft [&>svg]:text-success",
        warning: "border-warning-border bg-warning-soft [&>svg]:text-warning",
        error: "border-error-border bg-error-soft [&>svg]:text-error",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  }
)

const ICONS = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: OctagonAlert,
} as const

/* Sin `role` por defecto: un aviso estático no debe anunciarse al cargar.
   Pasa role="alert" a un error que aparece tras una acción y role="status" a
   una confirmación. `icon={null}` quita el icono; cualquier otro nodo lo
   sustituye. */
function Alert({
  className,
  variant,
  icon,
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    icon?: React.ReactNode | null
  }) {
  const Icon = ICONS[variant ?? "info"]
  const iconNode = icon === undefined ? <Icon aria-hidden="true" /> : icon

  return (
    <div
      data-slot="alert"
      data-variant={variant ?? "info"}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      {iconNode}
      {children}
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 text-label leading-5 font-semibold text-foreground", className)}
      {...props}
    />
  )
}

/* El cuerpo es la tinta al 80%: sobre un fondo teñido toma el matiz del
   estado en vez de quedarse en un gris ajeno. */
function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("col-start-2 mt-1 text-body-sm text-foreground/80 [&_p+p]:mt-2", className)}
      {...props}
    />
  )
}

function AlertActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-actions"
      className={cn("col-start-2 mt-3 flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertActions, alertVariants }
