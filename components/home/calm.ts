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

function quiet() {
  return new Promise<void>((done) => {
    const start = performance.now();
    let steady = 0;
    let last = 0;
    let place = globalThis.scrollY;
    const beat = (now: number) => {
      const moving = globalThis.scrollY !== place;
      place = globalThis.scrollY;
      steady = last && !moving && now - last < BEAT && shown() ? steady + 1 : 0;
      last = now;
      if (steady < STEADY && now - start < (moving ? SCROLLING : LIMIT)) requestAnimationFrame(beat);
      else done();
    };
    requestAnimationFrame(beat);
  });
}

let turn = Promise.resolve();

/* Se cumple cuando la gráfica va al día. La primera vez que el navegador pinta
   una sección compila sus degradados y sus máscaras, y mientras tanto no entrega
   fotogramas. Crear en ese momento un contexto de WebGL detiene la página hasta
   que termine. A mitad de un desplazamiento ese parón se nota más que nunca, así
   que también espera a que la página se detenga un instante. Si se acercan dos escenas a la vez, la segunda espera a que la
   primera ya vaya a su ritmo. */
export function calm() {
  turn = turn.then(quiet);
  return turn;
}
