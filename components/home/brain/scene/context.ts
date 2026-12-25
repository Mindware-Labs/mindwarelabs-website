/* El contexto con el que se comprueba si hay WebGL 2 es el mismo que después
   dibuja: crear uno detiene la página mientras la gráfica responde. */
let spare: HTMLCanvasElement | null = null;

function create() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" });
  return gl && canvas;
}

export function supportsWebgl() {
  spare ??= create();
  return spare !== null;
}

/* Un contexto liberado no se puede reutilizar: cada montaje estrena lienzo. */
export function takeCanvas() {
  const canvas = spare ?? create();
  spare = null;
  if (!canvas) throw new Error("Sin WebGL 2");
  return canvas;
}
