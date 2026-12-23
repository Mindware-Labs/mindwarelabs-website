"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { Answers } from "./answers";

/* Da vida al HTML que llegó del servidor, que no se vuelve a renderizar. */
export function Faq({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /* Los navegadores que no conocen `(scripting)` se quedan con la hoja de
       estilos sin JavaScript, donde está todo abierto. No hay nada que hacer. */
    if (!root.current || !window.matchMedia("(scripting: enabled)").matches) return;
    const answers = new Answers(root.current);
    return () => answers.dispose();
  }, []);

  return <div ref={root} className={className} data-faq="">{children}</div>;
}
