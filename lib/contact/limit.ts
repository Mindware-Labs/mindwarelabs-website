/* Freno a los envíos repetidos del formulario. La cuenta vive en la memoria del
   servidor: cada instancia lleva la suya y se pierde al reiniciar. Frena a un
   robot corriente, no un ataque repartido; para eso hace falta el cortafuegos
   del alojamiento. */
const WINDOW = 10 * 60_000;
const PER_CLIENT = 5;
/* Entre todos: la dirección del cliente se puede falsear según el alojamiento. */
const TOTAL = 40;

let sent: { client: string; at: number }[] = [];

/* Apunta un envío y dice si cabe. Los rechazados no cuentan. */
export function allowed(client: string, now = Date.now()) {
  sent = sent.filter(({ at }) => now - at < WINDOW);
  if (sent.length >= TOTAL || sent.filter((item) => item.client === client).length >= PER_CLIENT) return false;
  sent.push({ client, at: now });
  return true;
}
