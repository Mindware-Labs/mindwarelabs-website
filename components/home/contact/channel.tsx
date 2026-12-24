"use client";

import { createContext, type ReactNode, use, useState } from "react";
import type { ContactField } from "@/lib/contact";

export type Stage = "open" | "sending" | "failed" | "done";

/* Lo único que la escultura sabe del formulario: en qué punto está cada campo,
   nunca lo que dice. */
export type Signal = {
  stage: Stage;
  focus: ContactField | null;
  /* Campos escritos y válidos. */
  ready: readonly ContactField[];
  /* Si se puede enviar. */
  complete: boolean;
};

const REST: Signal = { stage: "open", focus: null, ready: [], complete: false };

/* Une el formulario con la escultura sin volver a pintar React. */
export class Channel {
  signal = REST;
  private readonly listeners = new Set<(signal: Signal, before: Signal) => void>();

  tell(change: Partial<Signal>) {
    const before = this.signal;
    if (Object.entries(change).every(([key, value]) => before[key as keyof Signal] === value)) return;
    this.signal = { ...before, ...change };
    for (const listener of this.listeners) listener(this.signal, before);
  }

  listen(listener: (signal: Signal, before: Signal) => void) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
}

const ChannelContext = createContext<Channel | null>(null);

export function Connection({ children }: { children: ReactNode }) {
  const [channel] = useState(() => new Channel());
  return <ChannelContext value={channel}>{children}</ChannelContext>;
}

export function useChannel() {
  const channel = use(ChannelContext);
  if (!channel) throw new Error("useChannel necesita <Connection>");
  return channel;
}
