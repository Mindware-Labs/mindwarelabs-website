import { compiled, programOf } from "../../faq/relief/program";
import type { Lamp } from "./lamp";
import { PEN } from "./letters";
import { lightFragment, lightNames, lightVertex } from "./light";

/* Talla las letras una vez y después solo cambia la luz. */
export class Engraver {
  private readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGL2RenderingContext;
  private readonly light;
  private readonly map: WebGLTexture;
  private pen = 0;

  /* Lanza un error sin WebGL 2. */
  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
    if (!gl) throw new Error("WebGL 2 no disponible");
    this.canvas = canvas;
    this.gl = gl;
    this.light = programOf(gl, lightVertex, lightFragment, lightNames);
    this.map = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
  }

  /* Si el sombreador ya está compilado. */
  get ready() {
    return compiled(this.gl);
  }

  /* `scale` es la de las letras y `groove`, lo que devuelve `grooveOf`. */
  carve(width: number, height: number, scale: number, groove: Float32Array) {
    const { canvas, gl } = this;
    [canvas.width, canvas.height] = [width, height];
    this.pen = PEN * scale;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB16F, width, height, 0, gl.RGB, gl.FLOAT, groove);
  }

  /* `height` es lo que se separa la lámpara del papel junto al puntero. */
  draw({ front, near, x, y }: Lamp, height: number) {
    const { canvas, gl, light } = this;
    gl.viewport(0, 0, canvas.width, canvas.height);
    light.start();
    gl.uniform3f(light.at.size, canvas.width, canvas.height, this.pen);
    gl.uniform4f(light.at.pointer, x, y, height, near);
    /* Llega con impulso y se posa. */
    gl.uniform1f(light.at.front, 1 - (1 - front) ** 1.5);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    this.gl.deleteTexture(this.map);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
