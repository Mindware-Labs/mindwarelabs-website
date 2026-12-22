import { WebGLRenderer } from "three";
import type { Entrance } from "../entrance";
import { FramePacer } from "./frame-pacer";
import type { LoadedSurface } from "./load-surface";
import { StageMotion } from "./motion";
import type { BrainPointer } from "./pointer";
import { Pulses } from "./pulses";
import { Stage } from "./stage";

/* Muestras por píxel físico: dos en pantallas de densidad baja y una en las
   demás. Siempre un múltiplo exacto, para que el navegador no remuestree el
   lienzo. Si el equipo no sostiene el ritmo, la escena baja de escalón. */
const QUALITY = [1, 0.75, 0.58];
const samplesFor = (density: number) => density < 1.5 ? density * 2 : Math.min(density, 2);

type Options = {
  canvas: HTMLCanvasElement;
  loaded: LoadedSurface;
  pointer: BrainPointer;
  /* Cómo entra la pieza. Se consulta hasta que deja de ser `wait`. */
  entrance: () => Entrance;
  /* Primer fotograma en pantalla: vacío si se forma, o idéntico al póster. */
  onReady: () => void;
  /* Sin worker o sin contexto: se queda el póster. */
  onFailure: () => void;
};

/* Renderizador y bucle. En marcha dibuja cada fotograma; en pausa, solo
   cuando algo cambia. */
export class BrainScene {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: WebGLRenderer;
  private readonly stage: Stage;
  private readonly pulses: Pulses;
  private readonly pointer: BrainPointer;
  private readonly motion = new StageMotion();
  private readonly pacer = new FramePacer();
  private readonly entrance: () => Entrance;
  private readonly onReady: () => void;
  private readonly onFailure: () => void;
  private readonly compiled: Promise<unknown>;
  private compiling = true;
  private disposed = false;
  private running = false;
  private painted = false;
  private request = 0;
  private lastTime = 0;
  private side = 1;
  private density = 1;
  private quality = 0;

  constructor({ canvas, loaded: { buffer, surface }, pointer, entrance, onReady, onFailure }: Options) {
    this.canvas = canvas;
    this.pointer = pointer;
    this.entrance = entrance;
    this.onReady = onReady;
    this.onFailure = onFailure;
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
    canvas.addEventListener("webglcontextlost", onFailure);
    this.pulses = new Pulses(surface.position.length / 4, pointer, () => this.stage.projection(), this.invalidate, onFailure);
    this.stage = new Stage(surface, this.pulses);
    this.stage.pose(this.motion);
    this.pulses.start(buffer);
    /* El controlador compila los shaders en paralelo mientras el worker
       prepara el primer impulso. Ninguno de los dos bloquea la página. */
    this.compiled = this.renderer.compileAsync(this.stage.scene, this.stage.camera);
    this.compiled.then(() => {
      this.compiling = false;
      this.invalidate();
    }, onFailure);
  }

  setRunning(running: boolean) {
    this.running = running;
    this.lastTime = 0;
    this.invalidate();
  }

  /* `side` en píxeles CSS. */
  resize(side: number, density: number) {
    this.side = side;
    this.density = density;
    const samples = samplesFor(density) * QUALITY[this.quality];
    this.renderer.setPixelRatio(samples);
    this.renderer.setSize(side, side);
    this.stage.height = side * samples;
    /* Cambiar el tamaño vacía el lienzo: se repinta en el mismo fotograma. */
    if (this.painted) this.renderer.render(this.stage.scene, this.stage.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.request);
    this.canvas.removeEventListener("webglcontextlost", this.onFailure);
    this.pulses.dispose();
    /* Three consulta los programas hasta que termina de compilar. */
    const release = () => {
      this.stage.dispose();
      this.renderer.dispose();
      if (!this.renderer.getContext().isContextLost()) this.renderer.forceContextLoss();
    };
    if (this.compiling) this.compiled.then(release, release);
    else release();
  }

  private readonly invalidate = () => {
    if (!this.request && !this.compiling && !this.disposed) this.request = requestAnimationFrame(this.frame);
  };

  private readonly frame = (now: number) => {
    this.request = 0;
    const delta = this.lastTime ? (now - this.lastTime) / 1000 : 0;
    this.lastTime = now;
    if (this.running && this.painted) {
      this.motion.advance(this.pointer, delta);
      if (this.motion.formation === 1 && this.pacer.measure(delta)) this.lowerQuality();
    }
    /* Hasta tener el impulso de apertura no se dibuja nada. La respuesta del
       worker pide el siguiente fotograma. */
    if (!this.painted) {
      if (!this.pulses.opened) return;
      const entrance = this.entrance();
      if (entrance === "wait") return this.invalidate();
      if (entrance === "form") this.motion.gather();
    }
    if (this.pulses.update(this.motion.time)) this.stage.uploadPulses();
    this.stage.pose(this.motion);
    this.renderer.render(this.stage.scene, this.stage.camera);
    if (!this.painted) {
      this.painted = true;
      this.onReady();
    }
    if (this.running) this.invalidate();
  };

  private lowerQuality() {
    if (this.quality === QUALITY.length - 1) return;
    this.quality++;
    this.resize(this.side, this.density);
  }
}
