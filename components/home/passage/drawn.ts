/* El atasco de la gráfica se nota a partir del cuarto fotograma: los anteriores
   los acepta sin haberlos dibujado. */
const FRAMES = 4;

/* La primera vez que se pinta una sección, la gráfica prepara sus degradados y
   sus máscaras y no entrega fotogramas. Con el reloj en marcha, la vista nueva
   aparecería casi terminada. Se cumple cuando la sección ya está dibujada: unos
   65 ms si no había nada que preparar. */
export async function drawn() {
  for (let i = 0; i < FRAMES; i++) await new Promise(requestAnimationFrame);
}
