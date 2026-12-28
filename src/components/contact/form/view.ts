import { type ContactField, contactFields } from "@/lib/contact";
import type { Stage } from "../channel";
import type { Control, Fields } from "./controls";

/* Escribe el estado del formulario sobre el HTML que llegó del servidor. */
export class View {
  private readonly form: HTMLFormElement;

  constructor(form: HTMLFormElement) {
    this.form = form;
  }

  /* Los avisos que hacen falta. El texto de cada uno espera en `data-error`. */
  errors(list: Fields) {
    for (const field of contactFields) {
      const wrong = list.includes(field);
      const box = this.fieldOf(field);
      const notice = box.querySelector<HTMLElement>("[data-error]")!;
      if (box.hasAttribute("data-invalid") === wrong) continue;
      box.toggleAttribute("data-invalid", wrong);
      notice.textContent = wrong ? notice.dataset.error! : "";
      /* En una elección, el aviso es del grupo. */
      const control = field === "kind" ? box : box.querySelector<Control>("input, textarea")!;
      if (wrong) {
        control.setAttribute("aria-invalid", "true");
        control.setAttribute("aria-describedby", notice.id);
      } else for (const name of ["aria-invalid", "aria-describedby"]) control.removeAttribute(name);
    }
  }

  ready(list: Fields) {
    for (const field of contactFields) this.fieldOf(field).toggleAttribute("data-ready", list.includes(field));
  }

  /* El nombre de la empresa abre su sitio solo cuando se pide. */
  company(asked: boolean) {
    this.find("[data-pair]").toggleAttribute("data-company", asked);
    this.find("[data-company-slot]").inert = !asked;
  }

  stage(stage: Stage) {
    const { form } = this;
    const busy = stage === "sending";
    const failed = stage === "failed";
    form.dataset.stage = stage;
    form.inert = stage === "done";
    form.setAttribute("aria-busy", String(busy));
    for (const control of form.querySelectorAll<Control>("input, textarea")) {
      if (control.type === "radio") control.disabled = busy;
      else control.readOnly = busy;
    }

    /* El botón sigue en «Enviando…» mientras el formulario se despide. */
    const label = stage === "done" ? "sending" : stage;
    const send = this.find("[data-send]");
    send.toggleAttribute("data-busy", label === "sending");
    if (label === "sending") send.setAttribute("aria-disabled", "true");
    else send.removeAttribute("aria-disabled");
    for (const text of send.querySelectorAll<HTMLElement>("[data-label]")) {
      if (text.dataset.label === label) text.removeAttribute("aria-hidden");
      else text.setAttribute("aria-hidden", "true");
    }

    const notice = this.find("[data-notice]");
    notice.dataset.rest ??= notice.textContent!;
    notice.toggleAttribute("data-failed", failed);
    notice.textContent = failed ? notice.dataset.failure! : notice.dataset.rest;
    const status = this.find("[role=status]");
    status.textContent = busy ? status.dataset.sending! : failed ? notice.dataset.failure! : "";
  }

  private find(selector: string) {
    return this.form.querySelector<HTMLElement>(selector)!;
  }

  private fieldOf(field: ContactField) {
    return this.find(`[data-field=${field}]`);
  }
}
