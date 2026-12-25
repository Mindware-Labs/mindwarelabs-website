import { dot } from "../../faq/relief/figures/dot";
import { mapFragment } from "../../faq/relief/figures/optics";
import { compiled, programOf } from "../../faq/relief/program";
import { type Fabric, PLACES, SKINS } from "./fabric/loom";
import { Paper } from "./paper";
import { depthVertex, grainNames, grainVertex } from "./shaders/grain";
import { threadNames } from "./shaders/thread";

/* Lo que cambia en cada fotograma. Ver `shaders/thread.ts`. */
export type Frame = {
  view: readonly number[];
  camera: readonly number[];
  turn: readonly number[];
  tie: readonly number[];
  body: readonly number[];
  edge: number;
  drop: number;
  pulses: Float32Array;
  lens: readonly number[];
};

/* Dibuja la escultura con WebGL 2 en dos pasadas: profundidad y grano. El
   tejido se sube una vez. Después solo se envía el estado. */
export class Sculptor {
  private readonly gl: WebGL2RenderingContext;
  private readonly paper: Paper;
  private readonly depth;
  private readonly grain;
  private readonly fabric: WebGLVertexArrayObject;
  private readonly places: WebGLBuffer;
  private readonly skins: WebGLBuffer;
  private readonly map: WebGLTexture;
  private readonly target: WebGLFramebuffer;
  private side = [0, 0];
  private count = 0;

  /* Lanza un error si el equipo no tiene WebGL 2. */
  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) throw new Error("Sin WebGL 2");
    this.gl = gl;
    this.paper = new Paper(gl);
    this.depth = programOf(gl, depthVertex, mapFragment, threadNames);
    this.grain = programOf(gl, grainVertex, dot, [...threadNames, ...grainNames]);
    this.fabric = gl.createVertexArray();
    this.places = gl.createBuffer();
    this.skins = gl.createBuffer();
    this.target = gl.createFramebuffer();
    this.map = gl.createTexture();
    gl.bindVertexArray(this.fabric);
    for (const index of [0, 1, 2, 3, 4]) gl.enableVertexAttribArray(index);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.places);
    for (const index of [0, 1, 2]) gl.vertexAttribPointer(index, 4, gl.FLOAT, false, PLACES * 4, index * 16);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.skins);
    for (const index of [0, 1]) gl.vertexAttribPointer(3 + index, 4, gl.BYTE, true, SKINS, index * 4);
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /* Si los sombreadores ya están compilados. */
  get ready() {
    return compiled(this.gl);
  }

  load({ places, skins, count }: Fabric) {
    const { gl } = this;
    this.count = count;
    for (const [buffer, data] of [[this.places, places], [this.skins, skins]] as const) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    }
  }

  draw(frame: Frame) {
    const { gl, depth, grain } = this;
    const paper = this.paper.place(frame);
    const { modeler } = this.paper;
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    const [width, height, , fine] = frame.view;
    this.fit(Math.round(width * fine), Math.round(height * fine));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
    gl.viewport(0, 0, this.side[0], this.side[1]);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    depth.start();
    this.strike(depth.at, paper);
    if (paper.phase) modeler.carve(paper, frame.view);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (paper.phase) modeler.paint(paper, frame.view, this.map);
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    grain.start();
    gl.uniform1i(grain.at.map, 0);
    gl.uniform3fv(grain.at.lens, frame.lens);
    this.strike(grain.at, paper);
  }

  /* Fuera de pantalla, el mapa y la hoja devuelven su memoria. */
  rest() {
    this.gl.bindTexture(this.gl.TEXTURE_2D, this.map);
    this.fit(1, 1);
    this.paper.modeler.rest();
  }

  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  private strike(at: Record<(typeof threadNames)[number], WebGLUniformLocation | null>, { frame, poses, hinge, phase }: ReturnType<Paper["place"]>) {
    const { gl } = this;
    for (const name of ["view", "camera", "tie", "body"] as const) gl.uniform4fv(at[name], frame[name]);
    gl.uniform1f(at.edge, frame.edge);
    gl.uniform1f(at.drop, frame.drop);
    gl.uniformMatrix4x3fv(at.paperPose, false, poses);
    gl.uniform1f(at.hinge, hinge);
    gl.uniform1f(at.phase, phase);
    gl.uniformMatrix3fv(at.turn, false, frame.turn);
    gl.uniform3fv(at.pulses, frame.pulses);
    gl.bindVertexArray(this.fabric);
    gl.drawArrays(gl.POINTS, 0, this.count);
  }

  private fit(width: number, height: number) {
    const { gl, side } = this;
    if (side[0] === width && side[1] === height) return;
    this.side = [width, height];
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, width, height, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.map, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
  }
}
