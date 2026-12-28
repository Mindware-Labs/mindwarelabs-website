import type { ContactData } from "./types";
import { invalidFields } from "./validate";

/* El servidor espera a Resend hasta 16 s entre los dos correos. */
const PATIENCE = 20_000;

/* El único punto de contacto con el servidor. Se resuelve si la solicitud llegó al
   equipo y se rechaza en cualquier otro caso. El idioma es el de la confirmación que
   recibe la persona. El otro lado está en `server/contact/`. */
export async function submitContactForm(data: ContactData, lang: string): Promise<void> {
  if (invalidFields(data).length) throw new Error("invalid");
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, lang }),
    signal: AbortSignal.timeout(PATIENCE),
  });
  if (!response.ok) throw new Error(String(response.status));
}
