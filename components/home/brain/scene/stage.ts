import { compiled, programOf } from "../../faq/relief/program";
import { grainsFragment, grainsVertex } from "../shaders/grains";
import { occluderFragment, occluderVertex } from "../shaders/occluder";
import { shadowFragment, shadowVertex } from "../shaders/shadow";
import { GRAINS, REST_TIME } from "./config";
import type { StageMotion } from "./motion";
import { clipOf, poseOf, PROJECTION } from "./pose";
import type { Pulses } from "./pulses";
import { type Surface, SURFACE_WIDTH } from "./surface";

const shared = ["projectionMatrix", "modelViewMatrix", "normalMatrix", "uHeight", "uForm", "uPosition", "uNormal"] as const;

/* Sombra y las dos pasadas del cerebro. Las posiciones salen de las texturas:
   no hay geometría, solo cuántos vértices se dibujan. */
export class Stage {
  private readonly gl: WebGL2RenderingContext;
  private readonly occluder;
  private readonly grains;
  private readonly shadow;
  private readonly count: number;
  private readonly pulses: Pulses;
  /* Alto del lienzo en muestras: de él depende el tamaño del grano. */
  private height = 1;
  /* Si los programas ya tienen lo que no cambia de un fotograma a otro. */
  private settled = false;

  constructor(gl: WebGL2RenderingContext, surface: Surface, pulses: Pulses) {
    this.gl = gl;
    this.count = surface.count;
    this.pulses = pulses;
    this.occluder = programOf(gl, occluderVertex, occluderFragment, shared);
    this.grains = programOf(gl, grainsVertex, grainsFragment, [...shared, "uArrival", "uTime", "uAge", "uLens", "uLight"]);
    this.shadow = programOf(gl, shadowVertex, shadowFragment, ["projectionMatrix", "place", "uStrength"]);
    [surface.position, surface.normal, pulses.arrival].forEach((data, unit) => this.keep(data, unit));
    gl.depthFunc(gl.LEQUAL);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /* Si los sombreadores ya están compilados. */
  get ready() {
    return compiled(this.gl);
  }

  /* `side` en píxeles CSS y `samples`, muestras en cada uno. */
  resize(side: number, samples: number) {
    const { canvas } = this.gl;
    canvas.width = canvas.height = Math.floor(side * samples);
    this.height = side * samples;
    this.settled = false;
  }

  uploadPulses() {
    const { gl, pulses: { arrival } } = this;
    gl.activeTexture(gl.TEXTURE2);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SURFACE_WIDTH, arrival.length / 4 / SURFACE_WIDTH, gl.RGBA, gl.UNSIGNED_BYTE, arrival);
  }

  draw(motion: StageMotion) {
    const { gl, occluder, grains, shadow, count, pulses } = this;
    const pose = poseOf(motion);
    if (!this.settled) this.settle();
    const { width, height } = gl.canvas;
    gl.viewport(0, 0, width, height);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.colorMask(false, false, false, false);
    this.place(occluder, pose, motion.formation);
    gl.drawArrays(gl.POINTS, 0, count);

    gl.colorMask(true, true, true, true);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    shadow.start();
    gl.uniform3fv(shadow.at.place, pose.shadow.place);
    gl.uniform1f(shadow.at.uStrength, pose.shadow.strength);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.enable(gl.DEPTH_TEST);
    this.place(grains, pose, motion.formation);
    gl.uniform1f(grains.at.uTime, REST_TIME + motion.time);
    gl.uniform4fv(grains.at.uAge, pulses.ages);
    gl.uniform3f(grains.at.uLens, motion.lensX.value, motion.lensY.value, motion.lens);
    gl.uniform3fv(grains.at.uLight, pose.light);
    gl.drawArrays(gl.POINTS, 0, count * GRAINS);
  }

  /* La matriz con la que el worker busca el punto bajo el puntero. */
  projection(motion: StageMotion) {
    return clipOf(poseOf(motion).view);
  }

  dispose() {
    /* Libera de una vez los programas, las texturas y el lienzo. */
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  private place({ start, at }: Pick<Stage["occluder"], "start" | "at">, { view, turn }: ReturnType<typeof poseOf>, formation: number) {
    const { gl } = this;
    start();
    gl.uniformMatrix4fv(at.modelViewMatrix, false, view);
    gl.uniformMatrix3fv(at.normalMatrix, false, turn);
    gl.uniform1f(at.uForm, formation);
  }

  /* Lente, medida y texturas: los programas las guardan. */
  private settle() {
    const { gl, occluder, grains, shadow } = this;
    this.settled = true;
    shadow.start();
    gl.uniformMatrix4fv(shadow.at.projectionMatrix, false, PROJECTION);
    for (const { start, at } of [occluder, grains]) {
      start();
      gl.uniformMatrix4fv(at.projectionMatrix, false, PROJECTION);
      gl.uniform1f(at.uHeight, this.height);
      gl.uniform1i(at.uPosition, 0);
      gl.uniform1i(at.uNormal, 1);
    }
    gl.uniform1i(grains.at.uArrival, 2);
  }

  /* Una textura de datos en su unidad: se lee punto a punto, sin suavizar. */
  private keep(data: Float32Array | Uint8Array, unit: number) {
    const { gl } = this;
    const exact = data instanceof Float32Array;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, gl.NEAREST);
    gl.texImage2D(
      gl.TEXTURE_2D, 0, exact ? gl.RGBA32F : gl.RGBA8, SURFACE_WIDTH, data.length / 4 / SURFACE_WIDTH, 0,
      gl.RGBA, exact ? gl.FLOAT : gl.UNSIGNED_BYTE, data,
    );
  }
}
