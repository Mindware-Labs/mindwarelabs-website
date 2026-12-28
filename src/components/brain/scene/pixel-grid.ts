/* La celda del hero cae en fracciones de píxel. Ajusta `element` a la rejilla
   física más cercana de su contenedor, con un desplazamiento menor que un
   píxel, y avisa de cada cambio de tamaño o densidad. */
export function alignToPixelGrid(element: HTMLElement, onChange: (side: number, density: number) => void) {
  const container = element.parentElement;
  if (!container) return () => {};
  const align = () => {
    const density = window.devicePixelRatio;
    const bounds = container.getBoundingClientRect();
    if (!bounds.width) return;
    const snap = (value: number) => Math.round(value * density) / density - value;
    /* El margen evita que el redondeo hacia abajo de la escena pierda un píxel. */
    const side = (Math.round(bounds.width * density) + 0.02) / density;
    element.style.left = `${snap(bounds.left + window.scrollX)}px`;
    element.style.top = `${snap(bounds.top + window.scrollY)}px`;
    element.style.width = element.style.height = `${side}px`;
    onChange(side, density);
  };
  align();
  const observer = new ResizeObserver(align);
  observer.observe(container);
  window.addEventListener("resize", align);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", align);
  };
}
