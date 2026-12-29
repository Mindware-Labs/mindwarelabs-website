import { sendContact } from "@/app/actions";
import type { ContactData } from "./types";
import { invalidFields } from "./validate";

/* El único punto de contacto con el servidor. Se cumple si el mensaje salió y
   se rechaza si no, con el motivo como mensaje. `trap` es el campo que solo rellena un robot. */
export async function submitContactForm(data: ContactData, trap = ""): Promise<void> {
  if (invalidFields(data).length) throw new Error("invalid");
  const delivery = await sendContact(data, trap);
  if (delivery !== "sent") throw new Error(delivery);
}
