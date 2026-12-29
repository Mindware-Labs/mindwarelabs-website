/* Primera parada del teclado: evita recorrer la cabecera en cada página. Solo se
   ve con el foco. Lleva al `<main id="content">`. */
export function SkipLink({ children }: { children: string }) {
  return <a href="#content" className="skip-link">{children}</a>;
}
