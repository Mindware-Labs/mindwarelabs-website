import { mapOf } from "./canvas";
import { Sculptor } from "./figures/sculptor";
import { fragment, vertex } from "./grain";
import { compiled, programOf } from "./program";
import type { Surface } from "./surface";

/* Dibuja el paisaje y, encima, la figura con WebGL 2, sin biblioteca. El
   paisaje son puntos y dos búferes que cambian en cada fotograma, 8 bytes por
   grano. De la figura se encarga `Sculptor`. */
export class Painter {
  private readonly gl: WebGL2RenderingContext;
  private readonly program;
  private readonly sculptor: Sculptor;
  private readonly places: WebGLBuffer;
  private readonly heights: WebGLBuffer;
  private readonly looks: WebGLBuffer;
  private count = 0;
  private batch = 0;

  /* Lanza un error si el equipo no tiene WebGL 2. */
  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) throw new Error("Sin WebGL 2");
    this.gl = gl;
    this.program = programOf(gl, vertex, fragment, ["view", "edge", "sky", "shore", "aside", "map"]);
    const attribute = (index: number, size: number, type: number, normalized = false) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, size, type, normalized, 0, 0);
      return buffer;
    };
    this.places = attribute(0, 4, gl.FLOAT);
    this.heights = attribute(1, 1, gl.FLOAT);
    this.looks = attribute(2, 4, gl.UNSIGNED_BYTE, true);
    this.sculptor = new Sculptor(gl);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /* Si los sombreadores ya están compilados. */
  get ready() {
    return compiled(this.gl);
  }

  /* Una rejilla nueva: lo que no cambia se sube una sola vez. */
  load(places: Float32Array) {
    const { gl } = this;
    this.count = places.length / 4;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.places);
    gl.bufferData(gl.ARRAY_BUFFER, places, gl.STATIC_DRAW);
    for (const buffer of [this.heights, this.looks]) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, this.count * 4, gl.DYNAMIC_DRAW);
    }
  }

  draw({ view: { width, height, density }, heights, looks, roof, bent, illustration }: Surface, wide: boolean) {
    const { gl, sculptor, program: { start, at } } = this;
    const samples = gl.drawingBufferWidth / width;
    const view = [width, height, samples, mapOf(samples, density)];
    const drawn = illustration.pen.strokes.length > 0;
    if (this.batch !== illustration.studio.batch) sculptor.clear();
    this.batch = illustration.studio.batch;
    if (drawn) sculptor.carve(illustration, view);

    /* Al pedir o devolver memoria queda puesta la hoja, y sin figura nadie la quita:
       el lienzo seguiría mostrando lo anterior. */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);
    start();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.heights);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, heights);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.looks);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, looks);
    gl.uniform4fv(at.view, view);
    /* El paisaje se deshace en sus cuatro lados: junto a la fibra, en el borde
       de la ventana, en los pies y bajo el texto. */
    gl.uniform4f(at.edge, wide ? width * 0.03 : 0, width * (wide ? 0.24 : 0.16), height * (wide ? 0.13 : 0.1), roof);
    gl.uniform1f(at.shore, width * 0.16);
    gl.uniform1f(at.sky, bent);
    gl.uniform1f(at.aside, drawn ? illustration.phase : 0);
    gl.uniform1i(at.map, 0);
    gl.bindTexture(gl.TEXTURE_2D, sculptor.map);
    gl.drawArrays(gl.POINTS, 0, this.count);
    if (drawn) sculptor.paint(illustration, view);
  }

  /* Lo dibujado sigue en el lienzo. Se libera lo que solo sirve para dibujar. */
  rest() {
    this.sculptor.rest();
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
  }

  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
