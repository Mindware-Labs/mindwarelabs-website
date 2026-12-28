import { entranceOf, showPoster } from "./entrance";
import { BrainScene } from "./scene/brain-scene";
import { takeCanvas } from "./scene/context";
import { loadSurface } from "./scene/load-surface";
import { alignToPixelGrid } from "./scene/pixel-grid";
import type { BrainPointer } from "./scene/pointer";

type Options = { stage: HTMLElement; pointer: BrainPointer; running: () => boolean; signal: AbortSignal };

/* Crea la escena en el hueco que dejó el servidor. Al cancelar `signal`, la libera.
   Devuelve cómo ponerla en marcha o en pausa. */
export function startScene({ stage, pointer, running, signal }: Options) {
  const frame = stage.querySelector<HTMLElement>("[data-canvas]")!;
  let scene: BrainScene | null = null;
  let canvas: HTMLCanvasElement | null = null;
  let stopAligning = () => {};

  const release = () => {
    stopAligning();
    scene?.dispose();
    scene = null;
    canvas?.remove();
    delete frame.dataset.ready;
  };
  const fail = () => {
    if (signal.aborted) return;
    signal.removeEventListener("abort", release);
    showPoster(stage);
    release();
  };
  signal.addEventListener("abort", release, { once: true });

  loadSurface().then((loaded) => {
    if (signal.aborted) return;
    canvas = takeCanvas();
    frame.append(canvas);
    const current = scene = new BrainScene({
      canvas,
      loaded,
      pointer,
      /* En pausa se dibuja la pose del póster: así se captura. */
      entrance: () => running() ? entranceOf(stage) : "still",
      onReady: () => { frame.dataset.ready = ""; },
      onFailure: fail,
    });
    stopAligning = alignToPixelGrid(frame, (side, density) => current.resize(side, density));
    current.setRunning(running());
  }).catch(fail);

  return (run: boolean) => scene?.setRunning(run);
}
