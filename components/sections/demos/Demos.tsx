"use client";

import { Check } from "lucide-react";
import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import type { DemoMessages } from "@/lib/demos";
import styles from "./demos.module.css";

/* Demostraciones de los servicios. Funcionan con datos de muestra en el
   navegador: no llaman a ningún servicio. */

export function SheetDemo({ text }: { text: DemoMessages["sheet"] }) {
  const ref = useRef<HTMLDivElement>(null);
  const table = (rows: readonly (readonly string[])[]) => (
    <div className={styles.rows}>
      <div className={styles.row}>{text.columns.map((name) => <span key={name}>{name}</span>)}</div>
      {rows.map((row, i) => <div key={i} className={styles.row}>{row.map((cell, j) => <span key={j}>{cell}</span>)}</div>)}
    </div>
  );
  return (
    <div ref={ref} className={styles.compare}>
      <div aria-hidden="true" className={styles.sheet}>
        <p>{text.file}</p>
        {table(text.messy)}
      </div>
      <div aria-hidden="true" className={styles.app}>
        <p>{text.app}</p>
        {table(text.clean)}
      </div>
      <input
        type="range"
        aria-label={text.label}
        defaultValue={42}
        className={styles.cutter}
        onInput={(event) => ref.current?.style.setProperty("--cut", event.currentTarget.value)}
      />
      <span aria-hidden="true" className={styles.cut}><i /></span>
    </div>
  );
}

export function BookingDemo({ text }: { text: DemoMessages["booking"] }) {
  const [mobile, setMobile] = useState(false);
  const [day, setDay] = useState(3);
  const [slot, setSlot] = useState(1);
  const [booked, setBooked] = useState(false);
  return (
    <div className={styles.booking}>
      <div role="group" aria-label={text.view} className={styles.switch}>
        <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)}>{text.web}</button>
        <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)}>{text.mobile}</button>
      </div>
      <div className={styles.viewport} data-mobile={mobile || undefined}>
        <div className={styles.page}>
          <p className={styles.pageTitle}>{text.title}</p>
          <div className={styles.days}>
            {text.days.map((name, i) => (
              <button key={name} type="button" aria-pressed={i === day} onClick={() => { setDay(i); setBooked(false); }}>{name}<b>{text.dates[i]}</b></button>
            ))}
          </div>
          <div className={styles.slots} role="group" aria-label={text.hours}>
            {text.slots.map((time, i) => (
              <button key={time} type="button" aria-pressed={i === slot} onClick={() => { setSlot(i); setBooked(false); }}>{time}</button>
            ))}
          </div>
          <div className={styles.summary}>
            <p aria-live="polite">{booked ? text.booked : text.summary}<b>{text.days[day]} {text.dates[day]}, {text.slots[slot]}</b></p>
            <button type="button" aria-pressed={booked} onClick={() => setBooked((value) => !value)}>
              {booked && <Check aria-hidden="true" strokeWidth={2.2} />}
              {booked ? text.undo : text.confirm}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const FULL = 24;
const PRICE = 18;

export function SyncDemo({ text }: { text: DemoMessages["sync"] }) {
  const [stock, setStock] = useState(FULL);
  const sold = FULL - stock;
  return (
    <div className={styles.sync} style={{ "--level": stock / FULL } as CSSProperties}>
      <div className={styles.store}>
        <p>{text.store}</p>
        <strong>{text.product}</strong>
        <span>{text.left} {stock}</span>
        <button type="button" onClick={() => setStock(stock ? stock - 1 : FULL)}>{stock ? text.sell : text.restock}</button>
      </div>
      <svg aria-hidden="true" viewBox="0 0 120 200" preserveAspectRatio="none" className={styles.wires}>
        <path d="M0 100C60 100 60 48 120 48M0 100C60 100 60 152 120 152" />
        {sold > 0 && <path key={sold} className={styles.signal} pathLength={1} d="M0 100C60 100 60 48 120 48M0 100C60 100 60 152 120 152" />}
      </svg>
      <div className={styles.systems} aria-live="polite" aria-atomic="false">
        <div>
          <p>{text.stock}</p>
          <strong>{stock} <small>{text.units}</small></strong>
          <span className={styles.level}><i /></span>
        </div>
        <div>
          <p>{text.books}</p>
          <strong>${sold * PRICE} <small>{sold} {text.sold}</small></strong>
          <span>{text.sales}</span>
        </div>
      </div>
    </div>
  );
}

export function FlowDemo({ text }: { text: DemoMessages["flow"] }) {
  const [step, setStep] = useState(-1);
  const total = text.steps.length;
  const running = step >= 0 && step < total;
  const ref = useRef<HTMLDivElement>(null);
  /* Primera ejecución al entrar en pantalla; después, con el botón. */
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setStep((current) => (current < 0 ? 0 : current));
    }, { threshold: 0.6 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep(step + 1), 620);
    return () => window.clearTimeout(timer);
  }, [running, step]);
  return (
    <div ref={ref} className={styles.flow} style={{ "--done": Math.max(0, Math.min(step, total - 1)) / (total - 1) } as CSSProperties}>
      <ol>
        {text.steps.map(({ title, done }, i) => (
          <li key={title} data-state={i < step ? "done" : i === step ? "now" : undefined}>
            <i aria-hidden="true"><Check strokeWidth={2.4} /></i>
            <strong>{title}</strong>
            <span>{i < step ? done : text.idle}</span>
          </li>
        ))}
      </ol>
      <button type="button" aria-disabled={running} onClick={() => { if (!running) setStep(0); }}>{running ? text.running : text.run}</button>
    </div>
  );
}

const SERVERS = 8;
const CAPACITY = 1500;

export function CloudDemo({ text, locale }: { text: DemoMessages["cloud"]; locale: string }) {
  const id = useId();
  const [visits, setVisits] = useState(4200);
  const active = Math.min(SERVERS, Math.ceil(visits / CAPACITY));
  const load = visits / active / CAPACITY;
  return (
    <div className={styles.cloud}>
      <div aria-hidden="true" className={styles.servers}>
        {Array.from({ length: SERVERS }, (_, i) => (
          <span key={i} data-on={i < active || undefined} style={{ "--load": i < active ? load : 0 } as CSSProperties} />
        ))}
      </div>
      <label htmlFor={id}>{text.label}</label>
      <input id={id} type="range" min={300} max={SERVERS * CAPACITY} step={100} value={visits} onChange={(event) => setVisits(Number(event.target.value))} style={{ "--at": (visits - 300) / (SERVERS * CAPACITY - 300) } as CSSProperties} />
      <output htmlFor={id}>
        <span>{visits.toLocaleString(locale)} {text.unit}</span>
        <strong>{active} {active === 1 ? text.server : text.active}</strong>
      </output>
    </div>
  );
}

export function ExtractDemo({ text }: { text: DemoMessages["extract"] }) {
  const [active, setActive] = useState(1);
  return (
    <div className={styles.extract}>
      <blockquote>
        {text.message.map(({ text: part, field }, i) => field === undefined
          ? part
          : <mark key={i} data-on={field === active || undefined} onPointerEnter={() => setActive(field)}>{part}</mark>)}
      </blockquote>
      <div role="group" aria-label={text.result}>
        <p>{text.result}</p>
        {text.fields.map(({ name, value }, i) => (
          <button key={name} type="button" aria-pressed={i === active} onClick={() => setActive(i)} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
            <span>{name}</span><b>{value}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
