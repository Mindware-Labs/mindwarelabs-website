import type { ContactData } from "../../src/lib/contact/types.ts";
import type { Lang } from "../../src/lib/detect-lang.ts";
import { SITE_URL } from "../../src/lib/site.ts";
import { type Attachment, header, logo } from "./images.ts";
import { button, escape, layout } from "./layout.ts";

export type Content = { subject: string; html: string; text: string; attachments: Attachment[] };

const KINDS: Record<string, string> = { company: "Empresa", venture: "Emprendimiento", independent: "Independiente" };

/* Para el equipo, siempre en español. Al responder, se escribe a la persona. */
export function notice({ kind, name, company, email, message }: ContactData): Content {
  const rows = [["Nombre", name], ["Quién escribe", KINDS[kind]], ...(company ? [["Empresa", company]] : []), ["Correo", email]];
  const who = company ? `${name}, de ${company}` : name;
  const cells = rows.map(([label, value]) => `<tr>
<td width="116" style="padding:6px 16px 6px 0;color:#5B5563;font-size:15px;line-height:1.5;vertical-align:top">${label}</td>
<td style="padding:6px 0;color:#1E1B22;font-size:16px;line-height:1.5;font-weight:500;word-break:break-word">${escape(value)}</td>
</tr>`).join("");
  return {
    subject: `Nueva solicitud de ${who}`,
    html: layout({
      lang: "es", preview: message.slice(0, 120), title: "Nueva solicitud", rest: "desde la web.",
      body: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${cells}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr><td bgcolor="#F8F3FA" style="background:#F8F3FA;border-radius:16px;padding:22px 24px">
<p style="margin:0 0 8px;color:#5B5563;font-size:15px;line-height:1.5">Qué servicio le interesa</p>
<p style="margin:0;color:#1E1B22;font-size:17px;line-height:1.6;word-break:break-word">${escape(message).replace(/\r?\n/g, "<br>")}</p>
</td></tr></table>
${button("Responder", `mailto:${email}?subject=${encodeURIComponent("Tu solicitud en Mindware Labs")}`)}`,
      wide: false, foot: "También puedes responder a este correo: le llegará directamente.",
    }),
    text: `${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nQué servicio le interesa:\n${message}\n\nResponde a este correo para escribirle directamente.`,
    attachments: [logo],
  };
}

const TEXTS = {
  es: {
    subject: "Recibimos tu solicitud",
    title: "Recibimos", rest: "tu solicitud.",
    hello: (name: string) => (name ? `Hola, ${name}:` : "Hola:"),
    lines: ["Tu solicitud se registró correctamente. Gracias por contarnos qué quieres construir.", "Vamos a leerla con calma y te responderemos a este mismo correo."],
    action: "Ver nuestros proyectos",
    foot: "¿Quieres añadir algo? Responde a este mensaje. Si no enviaste esta solicitud, puedes ignorarlo.",
  },
  en: {
    subject: "We received your request",
    title: "We received", rest: "your request.",
    hello: (name: string) => (name ? `Hi ${name},` : "Hi,"),
    lines: ["Your request was registered successfully. Thank you for telling us what you want to build.", "We’ll read it carefully and reply to this email address."],
    action: "See our projects",
    foot: "Want to add something? Just reply to this message. If you didn’t send this request, you can ignore it.",
  },
} satisfies Record<Lang, unknown>;

/* Cualquiera puede escribir el correo de otra persona. Por eso la confirmación no
   repite el mensaje, y solo saluda por su nombre si parece uno. */
export const greetable = (name: string) => (/^[\p{L}\p{M}'’. -]{1,40}$/u.test(name) && !/\.\S/.test(name) ? name : "");

export function confirmation({ name }: ContactData, lang: Lang): Content {
  const { subject, title, rest, hello, lines, action, foot } = TEXTS[lang];
  const projects = `${SITE_URL}/?lang=${lang}#projects`;
  const all = [hello(greetable(name)), ...lines];
  return {
    subject,
    html: layout({
      lang, preview: lines[0], title, rest, foot, wide: true,
      body: all.map((line) => `<p style="margin:0 0 14px;color:#443E4B;font-size:17px;line-height:1.6">${escape(line)}</p>`).join("") + button(action, projects),
    }),
    text: `${all.join("\n\n")}\n\n${action}: ${projects}\n\n${foot}\n\nMindware Labs`,
    attachments: [header],
  };
}
