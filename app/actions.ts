"use server";

import { headers } from "next/headers";
import { allowed } from "@/lib/contact/limit";
import { invalidFields } from "@/lib/contact/validate";
import { type ContactData, contactFields, type Delivery } from "@/lib/contact/types";
import { CONTACT_EMAIL, CONTACT_LIMITS } from "@/lib/site";

const KINDS: Record<string, string> = { company: "Empresa", venture: "Emprendimiento", independent: "Independiente" };

/* La dirección de quien escribe, tal como la pone el alojamiento. */
async function sender() {
  const incoming = await headers();
  return incoming.get("x-real-ip") ?? incoming.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
}

/* Envía el formulario al correo del estudio con la API de Resend y responde qué
   pasó. RESEND_API_KEY es obligatoria. CONTACT_FROM debe usar un dominio
   verificado. `trap` es el campo trampa: una persona no lo ve ni lo rellena. */
export async function sendContact(sent: ContactData, trap: string): Promise<Delivery> {
  /* Llega del navegador: puede traer cualquier cosa. */
  const data = Object.fromEntries(contactFields.map((field) => [
    field, String(sent?.[field] ?? "").trim().slice(0, CONTACT_LIMITS[field]),
  ])) as ContactData;
  if (invalidFields(data).length) return "failed";
  if (trap) return "sent";

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("Contacto: falta RESEND_API_KEY; el mensaje no se envió.");
    return "failed";
  }
  if (!allowed(await sender())) return "limited";
  const name = data.name.replace(/\s+/g, " ");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Mindware Labs <onboarding@resend.dev>",
        to: [CONTACT_EMAIL],
        reply_to: data.email,
        subject: `Contacto web: ${name}`,
        text: `Quién escribe: ${KINDS[data.kind]}\nNombre: ${name}\nCorreo: ${data.email}\nEmpresa: ${data.company || "—"}\n\n${data.message}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) console.error(`Contacto: Resend respondió ${response.status}.`);
    return response.ok ? "sent" : "failed";
  } catch (error) {
    console.error("Contacto: no se pudo conectar con Resend.", error instanceof Error ? error.name : "");
    return "failed";
  }
}
