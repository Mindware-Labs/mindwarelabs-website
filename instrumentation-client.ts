/* Solo en desarrollo. Algunas extensiones del navegador, como Urban VPN, marcan
   el HTML antes de que React lo revise, y Next lo muestra como un error de
   hidratación de la página. Aquí se retiran sus marcas: `bis_*`,
   `__processed_*` y su script. Una diferencia real del código sigue avisando. */
if (process.env.NODE_ENV === "development") {
  /* Devuelve si había algo que retirar. */
  const clean = (element: Element) => {
    const foreign = element.matches('script[src^="chrome-extension://"]');
    const marks = element.getAttributeNames().filter((name) => /^(bis_|__processed_)/.test(name));
    if (foreign) element.remove();
    for (const name of marks) element.removeAttribute(name);
    return foreign || marks.length > 0;
  };
  document.querySelectorAll("*").forEach(clean);

  /* La extensión puede volver a marcar la página mientras React la revisa. Se
     vigilan todos los atributos porque `__processed_*` cambia de nombre en cada
     carga. El tope evita una pelea sin fin entre las dos. */
  let rounds = 0;
  const observer = new MutationObserver((changes) => {
    let found = false;
    for (const { target, addedNodes } of changes) {
      for (const node of [target, ...addedNodes]) if (node instanceof Element && clean(node)) found = true;
    }
    if (found && ++rounds === 100) observer.disconnect();
  });
  observer.observe(document, { subtree: true, childList: true, attributes: true });
  setTimeout(() => observer.disconnect(), 5000);
}
