/* Fotogramas seguidos a su ritmo, lo que dura el más largo y la espera máxima,
   en milisegundos. */
const STEADY = 6;
const BEAT = 40;
const LIMIT = 900;
/* La espera máxima mientras la página se desplaza. */
const SCROLLING = 1800;

/* Si la página ya se ha visto. Donde el navegador no lo dice, se da por hecho. */
const shown = () => !PerformanceObserver.supportedEntryTypes?.includes("paint")
  || performance.getEntriesByType("paint").length > 0;

function quiet(signal?: AbortSignal) {
  return new Promise<void>((done) => {
    if (signal?.aborted) return done();
    let frame: number;
    const cancel = () => {
      cancelAnimationFrame(frame);
      done();
    };
    signal?.addEventListener("abort", cancel, { once: true });
    const start = performance.now();
    let steady = 0;
    let last = 0;
    let place = globalThis.scrollY;
    const beat = (now: number) => {
      const current = globalThis.scrollY;
      const moving = current !== place;
      place = current;
      steady = last && !moving && now - last < BEAT && shown() ? steady + 1 : 0;
      last = now;
      if (steady < STEADY && now - start < (moving ? SCROLLING : LIMIT)) frame = requestAnimationFrame(beat);
      else {
        signal?.removeEventListener("abort", cancel);
        done();
      }
    };
    frame = requestAnimationFrame(beat);
  });
}

let turn = Promise.resolve();

/* Se cumple cuando la gráfica va al día. La primera vez que el navegador pinta
   una sección compila sus degradados y sus máscaras, y mientras tanto no entrega
   fotogramas. Crear en ese momento un contexto de WebGL detiene la página hasta
   que termine. A mitad de un desplazamiento ese parón se nota más que nunca, así
   que también espera a que la página se detenga un instante. Si se acercan dos
   escenas a la vez, la segunda espera a la primera. Al cancelar, se libera el
   turno y quien llamó debe comprobar su señal antes de continuar. */
export function calm(signal?: AbortSignal) {
  turn = turn.then(() => quiet(signal));
  return turn;
}
