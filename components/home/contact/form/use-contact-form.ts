import { type FocusEvent, type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type ContactField, contactFields, isAsked } from "@/lib/contact";
import { submitContactForm } from "@/lib/contact/submit";
import { invalidFields, isValid } from "@/lib/contact/validate";
import { type Stage, useChannel } from "../channel";
import { controlOf, type Fields, fieldOf, nextOf, read, swap } from "./controls";

/* El formulario. Lo escrito vive solo en los campos: aquí se guarda qué falta
   por corregir, qué está listo y en qué punto va el envío. */
export function useContactForm() {
  const channel = useChannel();
  const form = useRef<HTMLFormElement>(null);
  const edited = useRef(new Set<ContactField>());
  const [stage, setStage] = useState<Stage>("open");
  const [errors, setErrors] = useState<Fields>([]);
  const [ready, setReady] = useState<Fields>([]);
  const [asksCompany, setAsksCompany] = useState(false);
  const [name, setName] = useState("");
  const [limited, setLimited] = useState(false);

  const move = (next: Stage) => {
    setStage(next);
    channel.tell({ stage: next });
  };

  /* Mira los campos y cuenta solo lo que ha cambiado. */
  const sync = () => {
    const data = read(form.current!);
    const next = swap(channel.signal.ready, contactFields.filter((field) => data[field].trim() && isValid(field, data)));
    setReady(next);
    setAsksCompany(isAsked("company", data));
    channel.tell({ ready: next, complete: !invalidFields(data).length });
  };

  /* El navegador puede devolver lo escrito al recargar o al volver atrás. */
  useEffect(sync, [channel]);

  const send = async () => {
    /* Un envío a la vez. */
    if (channel.signal.stage === "sending") return;
    const data = read(form.current!);
    const missing = invalidFields(data);
    setErrors(missing);
    if (missing.length) return controlOf(form.current!, missing[0]).focus();
    move("sending");
    try {
      await submitContactForm(data, String(new FormData(form.current!).get("website") ?? ""));
      setName(data.name.trim().replace(/\s+/g, " "));
      move("done");
    } catch (error) {
      setLimited(error instanceof Error && error.message === "limited");
      move("failed");
    }
  };

  const listeners = {
    onSubmit: (event: FormEvent) => {
      event.preventDefault();
      void send();
    },
    onInput: ({ target }: FormEvent) => {
      const field = fieldOf(target);
      if (!field) return;
      edited.current.add(field);
      if (channel.signal.stage === "failed") move("open");
      /* Un aviso se retira en cuanto deja de ser cierto. */
      const data = read(form.current!);
      setErrors((list) => swap(list, list.filter((other) => !isValid(other, data))));
      sync();
    },
    onFocus: ({ target }: FocusEvent) => channel.tell({ focus: fieldOf(target) ?? null }),
    /* Solo se avisa al salir de un campo en el que se ha escrito. */
    onBlur: ({ target }: FocusEvent) => {
      channel.tell({ focus: null });
      const field = fieldOf(target);
      if (!field || !edited.current.has(field) || isValid(field, read(form.current!))) return;
      setErrors((list) => swap(list, [...list, field].filter((other, i, all) => all.indexOf(other) === i)));
    },
    /* Enter pasa al campo siguiente hasta que se puede enviar. */
    onKeyDown: (event: KeyboardEvent) => {
      const field = fieldOf(event.target);
      if (event.key !== "Enter" || event.nativeEvent.isComposing || !field || field === "message" || channel.signal.complete) return;
      event.preventDefault();
      controlOf(form.current!, nextOf(field, read(form.current!))!).focus();
    },
  };

  /* Vacía el formulario y vuelve al primer campo. */
  const restart = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    form.current!.reset();
    edited.current.clear();
    setErrors([]);
    sync();
    flushSync(() => move("open"));
    const first = controlOf(form.current!, "kind");
    first.focus({ preventScroll: true });
    first.scrollIntoView({ block: "nearest", behavior: still ? "instant" : "smooth" });
  };

  return { form, stage, errors, ready, asksCompany, name, limited, listeners, restart };
}
