import { programOf } from "../program";
import { sheetFragment, sheetNames, sheetVertex } from "./solid";

/* Lo que ocupa una figura a cada lado de su centro, en unidades de dibujo,
   mientras se mueve. El teléfono de los proyectos es el que más baja. */
export const HALF = [122, 97] as const;
/* Muestras de cada píxel del lienzo en una silueta. */
const SAMPLES = 4;

/* La hoja en la que se dibuja la figura, solo de su tamaño. Sus bordes llevan
   varias muestras por píxel. Después pasa entera al lienzo. */
export class Sheet {
  corner: [left: number, low: number] = [0, 0];
  private readonly gl: WebGL2RenderingContext;
  private readonly program;
  private readonly drawn: WebGLFramebuffer;
  private readonly flat: WebGLFramebuffer;
  private readonly ink: WebGLRenderbuffer;
  private readonly depth: WebGLRenderbuffer;
  private readonly texture: WebGLTexture;
  private readonly nothing: WebGLVertexArrayObject;
  private side = [0, 0];

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.program = programOf(gl, sheetVertex, sheetFragment, sheetNames);
    this.drawn = gl.createFramebuffer();
    this.flat = gl.createFramebuffer();
    this.ink = gl.createRenderbuffer();
    this.depth = gl.createRenderbuffer();
    this.texture = gl.createTexture();
    this.nothing = gl.createVertexArray();
  }

  open(view: readonly number[], [center, up, scale]: readonly number[]) {
    const { gl } = this;
    const [half, tall] = HALF.map((side) => Math.ceil(side * scale * view[2]));
    this.corner = [Math.round(center * view[2]) - half, Math.round(up * view[2]) - tall];
    this.fit(2 * half, 2 * tall);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.drawn);
    gl.viewport(-this.corner[0], -this.corner[1], gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }

  close(view: readonly number[], camera: readonly number[], phase: number) {
    const { gl, corner, side, program: { start, at } } = this;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.drawn);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.flat);
    gl.blitFramebuffer(0, 0, side[0], side[1], 0, 0, side[0], side[1], gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const [width, height] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    gl.viewport(0, 0, width, height);
    start();
    gl.uniform4fv(at.view, view);
    gl.uniform4fv(at.camera, camera);
    gl.uniform2fv(at.corner, corner);
    gl.uniform4f(at.sheet, corner[0] / width, corner[1] / height, side[0] / width, side[1] / height);
    gl.uniform1f(at.phase, phase);
    gl.uniform1i(at.map, 0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.bindVertexArray(this.nothing);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
  }

  /* Fuera de pantalla no se dibuja: devuelve su memoria hasta la próxima vez. */
  rest() {
    this.fit(1, 1);
  }

  private fit(width: number, height: number) {
    const { gl, side } = this;
    if (side[0] === width && side[1] === height) return;
    this.side = [width, height];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.drawn);
    for (const [buffer, format, point] of [[this.ink, gl.RGBA8, gl.COLOR_ATTACHMENT0], [this.depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]] as const) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SAMPLES, format, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, point, gl.RENDERBUFFER, buffer);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.flat);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.texture, 0);
  }
}
