"use server";

import { CONTACT_EMAIL, CONTACT_LIMITS } from "@/lib/site";

export type ContactField = "name" | "email" | "message";
export type ContactState = {
  status: "idle" | "invalid" | "failed" | "sent";
  errors: Partial<Record<ContactField, true>>;
  values: { name: string; email: string; company: string; message: string };
};

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

/* Envía el formulario al correo del estudio con la API de Resend.
   RESEND_API_KEY es obligatoria. CONTACT_FROM debe usar un dominio verificado. */
export async function sendContact(_previous: ContactState, form: FormData): Promise<ContactState> {
  const read = (key: keyof typeof CONTACT_LIMITS) => String(form.get(key) ?? "").trim().slice(0, CONTACT_LIMITS[key]);
  const values = { name: read("name").replace(/[\r\n]+/g, " "), email: read("email"), company: read("company"), message: read("message") };
  const errors: ContactState["errors"] = {};
  if (!values.name) errors.name = true;
  if (!EMAIL.test(values.email)) errors.email = true;
  if (values.message.length < 10) errors.message = true;
  if (Object.keys(errors).length) return { status: "invalid", errors, values };

  const done: ContactState = { status: "sent", errors: {}, values: { name: "", email: "", company: "", message: "" } };
  /* Campo trampa: una persona no lo ve ni lo rellena. */
  if (form.get("website")) return done;

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("Contacto: falta RESEND_API_KEY; el mensaje no se envió.");
    return { status: "failed", errors: {}, values };
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Mindware Labs <onboarding@resend.dev>",
        to: [CONTACT_EMAIL],
        reply_to: values.email,
        subject: `Contacto web: ${values.name}`,
        text: `Nombre: ${values.name}\nCorreo: ${values.email}\nEmpresa: ${values.company || "—"}\n\n${values.message}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error(`Contacto: Resend respondió ${response.status}.`);
      return { status: "failed", errors: {}, values };
    }
    return done;
  } catch (error) {
    console.error("Contacto: no se pudo conectar con Resend.", error instanceof Error ? error.name : "");
    return { status: "failed", errors: {}, values };
  }
}
