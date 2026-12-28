import { calm } from "./calm";

/* Milisegundos entre dos preguntas a la gráfica. */
const AGAIN = 150;

/* Hace un dibujo de ensayo cuando hay con qué hacerlo y la gráfica va al día. Se
   abandona en cuanto la escena deja de esperar. */
export function warmUp(waits: () => boolean, ready: () => boolean, draw: () => void) {
  if (!waits()) return;
  if (!ready()) {
    setTimeout(() => warmUp(waits, ready, draw), AGAIN);
    return;
  }
  void calm().then(() => { if (waits()) draw(); });
}
