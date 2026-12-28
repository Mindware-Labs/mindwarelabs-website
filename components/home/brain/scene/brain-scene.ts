import { onThemeChange } from "@/lib/theme";
import type { Entrance } from "../entrance";
import { FramePacer } from "./frame-pacer";
import type { LoadedSurface } from "./load-surface";
import { StageMotion } from "./motion";
import type { BrainPointer } from "./pointer";
import { Pulses } from "./pulses";
import { Rhythm } from "./rhythm";
import { Stage } from "./stage";

/* Muestras por píxel físico: dos en pantallas de densidad baja y una en las
   demás. Siempre un múltiplo exacto, para que el navegador no remuestree el
   lienzo. Si el equipo no sostiene el ritmo, la escena baja de escalón. */
const QUALITY = [1, 0.75, 0.58];
const samplesFor = (density: number) => density < 1.5 ? density * 2 : Math.min(density, 2);
/* Veces que se vuelve a probar con toda la calidad. */
const RETRIES = 2;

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

/* El bucle de la escena. En marcha dibuja al ritmo que decide `Rhythm`; en
   pausa, solo cuando algo cambia. */
export class BrainScene {
  private readonly canvas: HTMLCanvasElement;
  private readonly stage: Stage;
  private readonly pulses: Pulses;
  private readonly pointer: BrainPointer;
  private readonly motion = new StageMotion();
  private readonly pacer = new FramePacer();
  private readonly rhythm = new Rhythm();
  private readonly entrance: () => Entrance;
  private readonly onReady: () => void;
  private readonly onFailure: () => void;
  private disposed = false;
  private running = false;
  private painted = false;
  private request = 0;
  private lastTime = 0;
  /* Último aviso del navegador, aunque no se dibujara en él. */
  private lastBeat = 0;
  private side = 1;
  private density = 1;
  private quality = 0;
  private retries = RETRIES;
  private readonly offTheme = onThemeChange(() => this.invalidate());

  constructor({ canvas, loaded: { buffer, surface }, pointer, entrance, onReady, onFailure }: Options) {
    this.canvas = canvas;
    this.pointer = pointer;
    this.entrance = entrance;
    this.onReady = onReady;
    this.onFailure = onFailure;
    canvas.addEventListener("webglcontextlost", onFailure);
    this.pulses = new Pulses(surface.position.length / 4, pointer, () => this.stage.projection(this.motion), this.invalidate, onFailure);
    /* Los sombreadores se compilan aparte mientras el worker prepara el primer
       impulso. Ninguno de los dos detiene la página. */
    this.stage = new Stage(canvas.getContext("webgl2")!, surface, this.pulses);
    this.pulses.start(buffer);
  }

  setRunning(running: boolean) {
    /* Al volver a la portada se prueba de nuevo con toda la calidad: el equipo
       pudo ir lento por otra cosa. */
    if (running && !this.running && this.quality && this.retries) {
      this.retries--;
      this.setQuality(0);
    }
    this.running = running;
    this.lastTime = this.lastBeat = 0;
    this.invalidate();
  }

  /* `side` en píxeles CSS. */
  resize(side: number, density: number) {
    this.side = side;
    this.density = density;
    this.stage.resize(side, samplesFor(density) * QUALITY[this.quality]);
    /* Cambiar el tamaño vacía el lienzo: se repinta en el mismo fotograma. */
    if (this.painted) this.stage.draw(this.motion);
  }

  dispose() {
    this.disposed = true;
    this.offTheme();
    cancelAnimationFrame(this.request);
    this.canvas.removeEventListener("webglcontextlost", this.onFailure);
    this.pulses.dispose();
    this.stage.dispose();
  }

  private readonly invalidate = () => {
    if (!this.request && !this.disposed) this.request = requestAnimationFrame(this.frame);
  };

  private readonly frame = (now: number) => {
    this.request = 0;
    if (!this.stage.ready) return this.invalidate();
    const gap = this.lastBeat ? (now - this.lastBeat) / 1000 : 0;
    this.lastBeat = now;
    if (this.running && this.painted && !this.rhythm.due(gap, this.busy)) return this.invalidate();
    const delta = this.lastTime ? (now - this.lastTime) / 1000 : 0;
    this.lastTime = now;
    if (this.running && this.painted) {
      this.motion.advance(this.pointer, delta);
      if (this.motion.formation === 1 && this.pacer.measure(delta)) this.setQuality(this.quality + 1);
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
    this.stage.draw(this.motion);
    if (!this.painted) {
      this.painted = true;
      this.onReady();
    }
    if (this.running) this.invalidate();
  };

  /* La entrada, el puntero y las pulsaciones piden todos los fotogramas. */
  private get busy() {
    return this.pointer.inside || this.motion.moving || this.pulses.tapped;
  }

  private setQuality(quality: number) {
    if (quality === QUALITY.length) return;
    this.quality = quality;
    this.resize(this.side, this.density);
  }
}
