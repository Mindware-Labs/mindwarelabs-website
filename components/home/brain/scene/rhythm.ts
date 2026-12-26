/* Fotogramas por segundo que bastan cuando la pieza solo respira: el vaivén
   avanza menos de 0,1 px en cada uno. */
const AMPLE = 60;
/* Las pantallas de 60 Hz no dan 60 justos. */
const MARGIN = 0.05;
/* Peso de cada intervalo nuevo al estimar el ritmo de la pantalla. */
const BLEND = 0.08;
/* Un parón no dice nada de la pantalla. */
const LONGEST_GAP = 0.05;

/* Decide en qué fotogramas se dibuja. En pantallas de 60 a 119 Hz, en todos. En
   las más rápidas, y solo si nada pide más, en uno de cada dos, tres o cuatro:
   nunca menos de 60 por segundo. El movimiento sigue el reloj, así que su
   velocidad es la misma. */
export class Rhythm {
  private gap = 1 / AMPLE;
  private skipped = 0;

  /* `gap`, segundos desde el aviso anterior del navegador, se dibuje o no. */
  due(gap: number, busy: boolean) {
    if (gap > 0 && gap < LONGEST_GAP) this.gap += (gap - this.gap) * BLEND;
    const every = busy ? 1 : Math.max(1, Math.floor(1 / this.gap / AMPLE + MARGIN));
    if (++this.skipped < every) return false;
    this.skipped = 0;
    return true;
  }
}
