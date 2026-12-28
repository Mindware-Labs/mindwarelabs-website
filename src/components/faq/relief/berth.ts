import { copyOf, isShown, placeIn, type Scene } from "./stage";

/* El lienzo y el hueco que ocupa. En una columna hay uno para todas las respuestas:
   al irse deja una copia, y no se ve en el hueco nuevo hasta que se dibuja en él. */
export class Berth {
  readonly canvas = document.createElement("canvas");
  /* El lienzo tiene algo dibujado en este hueco. */
  drawn = false;
  /* En este hueco ya hubo una figura: el frente le pasa por encima. */
  formed = false;
  /* La copia que quedará aquí. Se hace en reposo: al pulsar otra pregunta no hay que
     volver a dibujar esta. */
  private copy: HTMLCanvasElement | null = null;

  /* `finish` dibuja la figura terminada si se va sin tener copia. */
  move(host: HTMLElement, before: Scene | null, finish: () => void) {
    if (before && !before.place.wide) {
      if (!this.copy && isShown(before)) {
        finish();
        this.keep();
      }
      if (this.copy) this.canvas.replaceWith(this.copy);
    }
    this.formed = placeIn(host, this.canvas);
    this.canvas.style.visibility = "hidden";
    this.copy = null;
    this.drawn = false;
  }

  keep() {
    this.copy = copyOf(this.canvas);
  }

  /* Se acaba de dibujar: la copia que hubiera ya no vale. */
  show() {
    this.copy = null;
    this.drawn = true;
    this.canvas.style.visibility = "";
  }
}
