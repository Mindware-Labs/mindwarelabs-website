import type { ComponentProps } from "react";

/* Botón nativo. React 19 permite pasar la referencia del menú como prop. */
export function Button({ className, type = "button", ...props }: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type={type}
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className ?? ""}`}
    />
  );
}
