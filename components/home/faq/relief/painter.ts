import { fragment, vertex } from "./grain";
import type { Surface } from "./surface";

/* Dibuja los granos con WebGL 2, sin biblioteca: son puntos y dos búferes que
   cambian en cada fotograma, 8 bytes por grano. */
export class Painter {
  private readonly gl: WebGL2RenderingContext;
  private readonly details: WebGLVertexArrayObject;
  private readonly dots: WebGLBuffer;
  private readonly program: WebGLProgram;
  private readonly places: WebGLBuffer;
  private readonly heights: WebGLBuffer;
  private readonly looks: WebGLBuffer;
  private uniforms: Record<"view" | "edge" | "sky", WebGLUniformLocation | null> | null = null;
  private count = 0;

  /* Lanza un error si el equipo no tiene WebGL 2. */
  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) throw new Error("Sin WebGL 2");
    this.gl = gl;
    this.program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(this.program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(this.program);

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

    /* Segunda pasada con las mismas tintas. Cada punto ya está proyectado. */
    this.details = gl.createVertexArray();
    gl.bindVertexArray(this.details);
    this.dots = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dots);
    for (const index of [0, 2]) {
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, 4, gl.FLOAT, false, 32, index * 8);
    }
    gl.bindVertexArray(null);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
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

  draw({ view: { width, height }, heights, looks, roof, bent, illustration }: Surface, wide: boolean) {
    const { gl, program } = this;
    if (!this.uniforms) {
      /* El primer dibujo espera al compilador. Hasta aquí trabaja aparte. */
      gl.useProgram(program);
      const locate = (name: string) => gl.getUniformLocation(program, name);
      this.uniforms = { view: locate("view"), edge: locate("edge"), sky: locate("sky") };
    }
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.heights);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, heights);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.looks);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, looks);
    gl.uniform3f(this.uniforms.view, width, height, gl.drawingBufferWidth / width);
    /* El paisaje se deshace junto a la fibra, en los pies y bajo el texto. */
    gl.uniform4f(this.uniforms.edge, wide ? width * 0.03 : 0, wide ? width * 0.22 : 0, height * 0.06, roof);
    gl.uniform1f(this.uniforms.sky, bent);
    gl.drawArrays(gl.POINTS, 0, this.count);
    if (!illustration.count) return;
    gl.bindVertexArray(this.details);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dots);
    gl.bufferData(gl.ARRAY_BUFFER, illustration.data, gl.STREAM_DRAW, 0, illustration.count * 8);
    gl.uniform1f(this.uniforms.sky, 1);
    gl.drawArrays(gl.POINTS, 0, illustration.count);
    gl.bindVertexArray(null);
  }

  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
