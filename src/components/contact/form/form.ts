import { type ContactField, contactFields, isAsked } from "@/lib/contact";
import { submitContactForm } from "@/lib/contact/submit";
import { invalidFields, isValid } from "@/lib/contact/validate";
import type { Channel, Stage } from "../channel";
import { controlOf, type Fields, fieldOf, nextOf, read, swap } from "./controls";
import { Done } from "./done";
import { mountGrow } from "./grow";
import { Invite } from "./invite";
import { View } from "./view";

const pace = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";

/* El formulario. Lo escrito vive solo en los campos: aquí se guarda qué falta
   por corregir, y en el canal, qué está listo y en qué punto va el envío. */
export function mountForm(root: HTMLElement, channel: Channel) {
  const form = root.querySelector("form")!;
  const view = new View(form);
  const button = form.querySelector<HTMLElement>("[data-send]")!;
  const invite = new Invite(button);
  const edited = new Set<ContactField>();
  let errors: Fields = [];

  const warn = (next: Fields) => view.errors(errors = swap(errors, next));

  const move = (stage: Stage) => {
    channel.tell({ stage });
    view.stage(stage);
  };

  /* Mira los campos y cuenta solo lo que ha cambiado. */
  const sync = () => {
    const data = read(form);
    const ready = swap(channel.signal.ready, contactFields.filter((field) => data[field].trim() && isValid(field, data)));
    const complete = !invalidFields(data).length;
    channel.tell({ ready, complete });
    invite.ready(complete);
    view.ready(ready);
    view.company(isAsked("company", data));
  };

  /* Vacía el formulario y vuelve al primer campo. */
  const restart = () => {
    form.reset();
    edited.clear();
    warn([]);
    sync();
    move("open");
    done.close();
    const first = controlOf(form, "kind");
    first.focus({ preventScroll: true });
    first.scrollIntoView({ block: "nearest", behavior: pace() });
  };
  const done = new Done(root, restart);

  const send = async () => {
    /* Un envío a la vez. */
    if (channel.signal.stage === "sending") return;
    const data = read(form);
    const missing = invalidFields(data);
    warn(missing);
    if (missing.length) return controlOf(form, missing[0]).focus();
    invite.stop();
    /* En un teléfono el teclado taparía lo que viene. Se cierra al pasar el foco al
       botón, y desde ahí se puede reintentar. */
    if (window.matchMedia("(pointer: coarse)").matches) button.focus({ preventScroll: true });
    move("sending");
    try {
      await submitContactForm(data, document.documentElement.lang);
    } catch {
      move("failed");
      /* El motivo va bajo el botón, que puede estar en el borde de la pantalla. */
      return form.querySelector("[data-notice]")!.scrollIntoView({ block: "nearest", behavior: pace() });
    }
    move("done");
    done.open(data.name.trim().replace(/\s+/g, " "));
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void send();
  });
  form.addEventListener("input", ({ target }) => {
    const field = fieldOf(target!);
    if (!field) return;
    edited.add(field);
    if (channel.signal.stage === "failed") move("open");
    /* Un aviso se retira en cuanto deja de ser cierto. */
    const data = read(form);
    warn(errors.filter((other) => !isValid(other, data)));
    sync();
  });
  form.addEventListener("focusin", ({ target }) => channel.tell({ focus: fieldOf(target!) ?? null }));
  /* Solo se avisa al salir de un campo en el que se ha escrito. */
  form.addEventListener("focusout", ({ target }) => {
    channel.tell({ focus: null });
    const field = fieldOf(target!);
    if (!field || !edited.has(field) || isValid(field, read(form))) return;
    warn([...new Set([...errors, field])]);
  });
  /* Enter pasa al campo siguiente hasta que se puede enviar. */
  form.addEventListener("keydown", (event) => {
    const field = fieldOf(event.target!);
    if (event.key !== "Enter" || event.isComposing || !field || field === "message" || channel.signal.complete) return;
    event.preventDefault();
    controlOf(form, nextOf(field, read(form))!).focus();
  });

  mountGrow(form.querySelector("textarea")!);
  /* El navegador puede devolver lo escrito al recargar o al volver atrás. */
  sync();
  window.addEventListener("pageshow", sync);
}
