import { programOf } from "../program";
import { Sheet } from "./sheet";
import { LINE, type Solid, VERTEX } from "./shell";
import { depthFragment, lineFragment, lineVertex, solidFragment, solidNames, solidVertex } from "./solid";
import type { Stroke } from "./stipple";

type Surface = Omit<Stroke, "cloud">;
type Figure = {
  frame: { camera: readonly number[]; lens: readonly number[]; pulses?: Float32Array };
  pen: { strokes: Surface[] };
  phase: number;
};

type Kind = "faces" | "lines";
type Part = { array: WebGLVertexArrayObject; count: number };
type Program = { start: () => void; at: Record<(typeof solidNames)[number], WebGLUniformLocation | null> };

const SENT = new Float32Array(0);

/* Dibuja las superficies de los cuerpos. Se suben una vez y cada fotograma solo
   dice dónde están. */
export class Modeler {
  private readonly gl: WebGL2RenderingContext;
  private readonly depth: Program;
  private readonly solid: Program;
  private readonly line: Program;
  private readonly sheet: Sheet;
  private readonly bodies = new Map<Solid, Record<Kind, Part>>();
  private readonly buffers: WebGLBuffer[] = [];

  constructor(gl: WebGL2RenderingContext, signal?: string) {
    this.gl = gl;
    this.depth = programOf(gl, solidVertex, depthFragment, solidNames);
    this.solid = programOf(gl, solidVertex, solidFragment(signal), solidNames);
    this.line = programOf(gl, lineVertex, lineFragment, solidNames);
    this.sheet = new Sheet(gl);
  }

  /* La profundidad de la figura, en el mapa que esté puesto. */
  carve({ frame, pen }: Figure, view: readonly number[]) {
    const { gl } = this;
    this.start(this.depth, view, frame);
    for (const stroke of pen.strokes) if (stroke.look[0] >= 0.5) this.put(stroke, "faces", this.depth);
    gl.bindVertexArray(null);
  }

  /* La luz, con todas sus muestras, y las aristas encima. */
  paint({ frame, pen, phase }: Figure, view: readonly number[], map: WebGLTexture) {
    const { gl, sheet, solid, line } = this;
    sheet.open(view, frame.camera);
    gl.bindTexture(gl.TEXTURE_2D, map);
    /* Lo que aparece o se va se funde con lo que tiene detrás. */
    const strokes = [...pen.strokes].sort((a, b) => b.look[0] - a.look[0]);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    this.start(solid, view, frame);
    gl.uniform1i(solid.at.map, 0);
    if (frame.pulses) gl.uniform3fv(solid.at.pulses, frame.pulses);
    gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    for (const stroke of strokes) {
      gl.blendColor(0, 0, 0, stroke.look[0]);
      /* A medio aparecer, el fondo de una pieza no asoma por su cara. */
      if (stroke.look[0] < 1) gl.enable(gl.CULL_FACE);
      this.put(stroke, "faces", solid);
    }
    gl.disable(gl.CULL_FACE);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    this.start(line, view, frame);
    for (const stroke of strokes) this.put(stroke, "lines", line);
    gl.depthMask(true);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
    sheet.close(view, frame.camera, phase);
  }

  rest() {
    this.sheet.rest();
  }

  /* Los cuerpos de otra medida ya no sirven. */
  clear() {
    for (const { faces, lines } of this.bodies.values()) for (const { array } of [faces, lines]) this.gl.deleteVertexArray(array);
    for (const buffer of this.buffers) this.gl.deleteBuffer(buffer);
    this.bodies.clear();
    this.buffers.length = 0;
  }

  private start({ start, at }: Program, view: readonly number[], { camera, lens }: Figure["frame"]) {
    const { gl } = this;
    start();
    gl.uniform4fv(at.view, view);
    gl.uniform4fv(at.camera, camera);
    gl.uniform3fv(at.lens, lens);
    gl.uniform2fv(at.corner, this.sheet.corner);
  }

  private put({ solid, turn, place, look }: Surface, kind: Kind, { at }: Program) {
    const { gl } = this;
    const { array, count } = (this.bodies.get(solid) ?? this.load(solid))[kind];
    if (!count) return;
    gl.bindVertexArray(array);
    gl.uniformMatrix3fv(at.turn, false, turn);
    gl.uniform4fv(at.spot, place);
    gl.uniform4fv(at.look, look);
    if (kind === "faces") gl.drawArrays(gl.TRIANGLES, 0, count);
    else gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }

  private load(solid: Solid) {
    const { gl } = this;
    const part = (list: Solid["faces"], size: number, sides: readonly number[], each: number): Part => {
      const array = gl.createVertexArray();
      const buffer = gl.createBuffer();
      gl.bindVertexArray(array);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, list, gl.STATIC_DRAW);
      sides.forEach((side, index) => {
        gl.enableVertexAttribArray(index);
        gl.vertexAttribPointer(index, side, gl.FLOAT, false, size * 4, index * 16);
        gl.vertexAttribDivisor(index, each);
      });
      this.buffers.push(buffer);
      return { array, count: list.length / size };
    };
    const body = { faces: part(solid.faces, VERTEX, [4, 4, 1], 0), lines: part(solid.lines, LINE, [4, 4], 1) };
    this.bodies.set(solid, body);
    /* Ya está en la tarjeta gráfica: la copia de la página sobra. */
    solid.faces = solid.lines = SENT;
    return body;
  }
}
