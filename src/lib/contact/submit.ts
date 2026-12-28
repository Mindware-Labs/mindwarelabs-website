import type { ContactData } from "./types";
import { invalidFields } from "./validate";

/* Qué textos acompañan al formulario. Al conectar el servicio real, `live`
   cambia el aviso y la confirmación. */
export const contactMode: "demo" | "live" = "demo";

/* Lo que tardaría un servidor cercano, en milisegundos. */
const LATENCY = 900;
/* Una dirección de este dominio, reservado para pruebas, siempre falla. */
const FAILING = "@error.test";

/* El único punto de contacto con el servidor. Hoy es una simulación: no envía,
   guarda ni registra nada. Para conectarlo basta con sustituir el cuerpo por
   una petición que se resuelva si la solicitud quedó registrada y se rechace
   si no. El formulario no conoce ningún otro detalle. */
export async function submitContactForm(data: ContactData): Promise<void> {
  if (invalidFields(data).length) throw new Error("invalid");
  await new Promise((resolve) => setTimeout(resolve, LATENCY));
  if (data.email.trim().toLowerCase().endsWith(FAILING)) throw new Error("rejected");
}
