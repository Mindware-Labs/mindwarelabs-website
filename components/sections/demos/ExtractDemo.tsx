"use client";

import { Check, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { DemoMessages } from "@/lib/demos";
import { createReader, type Reader } from "./brain-reader";
import styles from "./extract.module.css";
import { useArrival } from "./use-arrival";

/* Tiempo entre una frase y la siguiente. */
const BEAT = 700;

/* El mensaje se deshace en partículas, el cerebro las lee y al otro lado se
   vuelven datos. Sin JavaScript o con movimiento reducido queda la ficha ya
   rellena, y pulsar un dato señala de qué frase sale. */
export function ExtractDemo({ text }: { text: DemoMessages["extract"] }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const brain = useRef<HTMLDivElement>(null);
  const record = useRef<HTMLDivElement>(null);
  const reader = useRef<Reader | null>(null);
  const timers = useRef<number[]>([]);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<number | null>(1);
  const [filled, setFilled] = useState<readonly boolean[]>(() => text.fields.map(() => true));

  useEffect(() => {
    const pending = timers;
    const instance = createReader({ canvas: canvas.current!, brain: brain.current!, paper: record.current!, onReady: () => setReady(true) });
    reader.current = instance;
    return () => {
      pending.current.forEach(window.clearTimeout);
      instance.destroy();
    };
  }, []);

  const land = (field: number) => setFilled((now) => now.map((value, i) => value || i === field));
  const read = (field: number) => {
    setActive(field);
    const from = root.current?.querySelector<HTMLElement>(`mark[data-field="${field}"]`);
    const to = root.current?.querySelector<HTMLElement>(`b[data-field="${field}"]`);
    if (!from || !to || !reader.current?.fly(from, to, () => land(field))) return land(field);
    setFilled((now) => now.map((value, i) => value && i !== field));
  };
  const stop = () => {
    timers.current.forEach(window.clearTimeout);
    reader.current?.clear();
  };
  const readAll = () => {
    stop();
    setFilled(text.fields.map(() => false));
    timers.current = text.fields.map((_, i) => window.setTimeout(() => read(i), i * BEAT));
  };
  useArrival(root, () => { setActive(null); setFilled(text.fields.map(() => false)); }, readAll);

  return (
    <div ref={root} className={styles.extract} data-ready={ready || undefined}>
      <blockquote>
        {text.message.map(({ text: part, field }, i) => field === undefined
          ? part
          : <mark key={i} data-field={field} data-on={field === active || undefined}>{part}</mark>)}
      </blockquote>
      <div className={styles.mind}>
        <div ref={brain} aria-hidden="true" />
        <button type="button" onClick={readAll}><RotateCcw aria-hidden="true" strokeWidth={2} />{text.again}</button>
      </div>
      <div ref={record} role="group" aria-label={text.result} className={styles.record}>
        <p>{text.result}</p>
        {text.fields.map(({ name, value }, i) => (
          <button key={name} type="button" aria-pressed={i === active} data-filled={filled[i] || undefined} onClick={() => read(i)}>
            <span>{name}</span>
            <b data-field={i}>{value}</b>
            <Check aria-hidden="true" strokeWidth={2.5} />
          </button>
        ))}
      </div>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
