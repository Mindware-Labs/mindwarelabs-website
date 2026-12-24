import type { Illustration } from "../illustration";
import { programOf } from "../program";
import { type Cloud, STRIDE } from "./cloud";
import { dot } from "./dot";
import { dustNames, dustVertex } from "./dust";
import { mapFragment } from "./optics";
import { mapVertex, poseNames } from "./pose";
import type { Stroke } from "./stipple";

/* Dibuja las figuras. Los cuerpos se suben una vez y cada fotograma solo dice
   dónde están. */
export class Sculptor {
  /* Profundidad de la figura, un punto por píxel físico. */
  readonly map: WebGLTexture;
  private readonly gl: WebGL2RenderingContext;
  private readonly target: WebGLFramebuffer;
  private readonly ground: WebGLTexture;
  private readonly bodies = new Map<Cloud, WebGLVertexArrayObject>();
  private readonly mapping;
  private readonly dusting;
  private readonly buffers: WebGLBuffer[] = [];
  private side = [0, 0];

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.mapping = programOf(gl, mapVertex, mapFragment, poseNames);
    this.dusting = programOf(gl, dustVertex, dot, [...poseNames, ...dustNames]);
    this.map = this.texture();
    this.ground = this.texture();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 1, 1, 0, gl.RED, gl.FLOAT, null);
    this.target = gl.createFramebuffer();
  }

  /* Primera pasada. Deja el mapa listo para la figura y para el paisaje. */
  carve({ frame, pen }: Illustration, view: readonly number[]) {
    const { gl, mapping } = this;
    this.fit(Math.round(view[0] * view[3]), Math.round(view[1] * view[3]));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
    gl.viewport(0, 0, this.side[0], this.side[1]);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    mapping.start();
    gl.uniform4fv(mapping.at.view, view);
    gl.uniform4fv(mapping.at.camera, frame.camera);
    this.strike(pen.strokes, mapping.at);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /* Segunda pasada, sobre el paisaje. */
  paint({ frame, pen, floors, phase }: Illustration, view: readonly number[]) {
    const { gl, dusting: { at, start } } = this;
    start();
    gl.uniform4fv(at.view, view);
    gl.uniform4fv(at.camera, frame.camera);
    gl.uniform3fv(at.lens, frame.lens);
    gl.uniform1i(at.map, 0);
    gl.uniform1i(at.ground, 1);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.ground);
    if (phase < 1) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, floors.columns, floors.rows, 0, gl.RED, gl.FLOAT, floors.heights);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    this.strike(pen.strokes, at, (index) => gl.uniform3f(at.flight, phase, frame.room, index));
  }

  /* Los cuerpos de otra medida ya no sirven. */
  clear() {
    for (const body of this.bodies.values()) this.gl.deleteVertexArray(body);
    for (const buffer of this.buffers) this.gl.deleteBuffer(buffer);
    this.bodies.clear();
    this.buffers.length = 0;
  }

  private strike(strokes: readonly Stroke[], at: Record<(typeof poseNames)[number], WebGLUniformLocation | null>, each?: (index: number) => void) {
    const { gl } = this;
    strokes.forEach(({ cloud, turn, place, look }, index) => {
      const count = cloud.length / STRIDE;
      gl.bindVertexArray(this.bodies.get(cloud) ?? this.load(cloud));
      gl.uniformMatrix3fv(at.turn, false, turn);
      gl.uniform4fv(at.spot, place);
      gl.uniform4fv(at.look, look);
      gl.uniform1f(at.last, Math.max(1, count - 1));
      each?.(index);
      gl.drawArrays(gl.POINTS, 0, count);
    });
    gl.bindVertexArray(null);
  }

  private load(cloud: Cloud) {
    const { gl } = this;
    const body = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(body);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, cloud, gl.STATIC_DRAW);
    for (const index of [0, 1]) {
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, 4, gl.FLOAT, false, STRIDE * 4, index * 16);
    }
    this.bodies.set(cloud, body);
    this.buffers.push(buffer);
    return body;
  }

  private fit(width: number, height: number) {
    const { gl, side } = this;
    if (side[0] === width && side[1] === height) return;
    this.side = [width, height];
    gl.bindTexture(gl.TEXTURE_2D, this.map);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, width, height, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.map, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
  }

  private texture() {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);
    return texture;
  }
}
