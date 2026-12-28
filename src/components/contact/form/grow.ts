/* La altura del mensaje sale de su contenido. Donde existe `field-sizing` lo
   hace el navegador. En el resto se mide al escribir, al pegar, al vaciar el
   formulario y cuando cambia el ancho. */
export function mountGrow(text: HTMLTextAreaElement) {
  if (CSS.supports("field-sizing", "content")) return;
  const box = text.parentElement!;
  let wide = 0;
  const fit = () => {
    /* El hueco conserva su alto mientras se mide: la página no se mueve. */
    box.style.height = `${box.offsetHeight}px`;
    text.style.height = "";
    const more = text.scrollHeight - text.clientHeight;
    /* Con un solo renglón manda la hoja de estilos, como en los demás. */
    if (more > 1) text.style.height = `${text.offsetHeight + more}px`;
    box.style.height = "";
  };
  /* El navegador vacía los campos después de avisar. */
  const clear = () => queueMicrotask(fit);
  const size = new ResizeObserver(([{ contentRect: { width } }]) => {
    if (width === wide) return;
    wide = width;
    fit();
  });
  size.observe(box);
  text.addEventListener("input", fit);
  text.form!.addEventListener("reset", clear);
  void document.fonts.ready.then(fit);
}
