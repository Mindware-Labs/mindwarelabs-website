"use client";

import { Check, Minus, Plus } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { DemoMessages } from "@/lib/demos";
import styles from "./demos.module.css";
import { SyncScene } from "./SyncScene";
import { useArrival } from "./use-arrival";

/* Demostraciones de los servicios. Funcionan con datos de muestra en el
   navegador: no llaman a ningún servicio. */

export function SheetDemo({ text }: { text: DemoMessages["sheet"] }) {
  const ref = useRef<HTMLDivElement>(null);
  const cutter = useRef<HTMLInputElement>(null);
  const [moved, setMoved] = useState(false);
  /* En un teléfono quedan dos columnas y el corte cae entre ellas. */
  useEffect(() => {
    if (cutter.current && window.matchMedia("(width < 48rem)").matches) cutter.current.value = "42";
  }, []);
  const table = (rows: readonly (readonly string[])[]) => (
    <div className={styles.rows}>
      <div className={styles.row}>{text.columns.map((name) => <span key={name}>{name}</span>)}</div>
      {rows.map((row, i) => <div key={i} className={styles.row}>{row.map((cell, j) => <span key={j}>{cell}</span>)}</div>)}
    </div>
  );
  return (
    <>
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
        ref={cutter}
        type="range"
        aria-label={text.label}
        defaultValue={58}
        className={styles.cutter}
        onInput={(event) => {
          ref.current?.style.setProperty("--cut", event.currentTarget.value);
          setMoved(true);
        }}
      />
      <span aria-hidden="true" className={styles.cut}><i /></span>
    </div>
    <p aria-hidden="true" data-done={moved || undefined} className={styles.hint}>{text.note}</p>
    </>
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

const STOCK = 24;
const PRICE = 18;
const PER_BOX = 4;
const OLD_AMOUNT = 2;

export function SyncDemo({ text }: { text: DemoMessages["sync"] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [amount, setAmount] = useState(6);
  /* Lo último que recibió cada sistema. */
  const [known, setKnown] = useState(6);
  const [linked, setLinked] = useState(true);
  const change = (value: number) => {
    setAmount(value);
    if (linked) setKnown(value);
  };
  const link = (value: boolean) => {
    setLinked(value);
    if (value) setKnown(amount);
  };
  useArrival(ref, () => { setLinked(false); setKnown(OLD_AMOUNT); }, () => { setLinked(true); setKnown(amount); });
  const boxes = Math.ceil(known / PER_BOX);
  const systems = [
    { name: text.systems.store, value: `${known} ×`, unit: text.product },
    { name: text.systems.stock, value: STOCK - known, unit: text.units },
    { name: text.systems.books, value: `$${known * PRICE}`, unit: text.customer },
    { name: text.systems.shipping, value: boxes, unit: boxes === 1 ? text.box : text.boxes },
  ];
  const stale = known !== amount;
  return (
    <div ref={ref} className={styles.sync} data-stale={stale || undefined}>
      <div className={styles.stage}>
        <SyncScene linked={linked} units={known} stock={STOCK} boxes={boxes} pulse={amount} />
        <ul className={styles.systems}>
          {systems.map(({ name, value, unit }) => (
            <li key={name}>
              <p>{name}</p>
              <p><strong key={String(value)}>{value}</strong> {unit}</p>
              <em>{stale ? text.stale : text.fresh}</em>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.controls}>
        <p>{text.order}<b>{text.product}</b></p>
        <div role="group" aria-label={text.amount} className={styles.stepper}>
          <button type="button" aria-label={text.less} disabled={amount === 1} onClick={() => change(amount - 1)}><Minus aria-hidden="true" strokeWidth={2} /></button>
          <output>{amount}</output>
          <button type="button" aria-label={text.more} disabled={amount === STOCK} onClick={() => change(amount + 1)}><Plus aria-hidden="true" strokeWidth={2} /></button>
        </div>
        <button type="button" role="switch" aria-checked={linked} onClick={() => link(!linked)}><i aria-hidden="true" />{text.link}</button>
        <p aria-live="polite">{linked ? text.linked : text.unlinked}</p>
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

const VISITS = Array.from({ length: 100 }, (_, i) => i);

export function CloudDemo({ text }: { text: DemoMessages["cloud"] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(2);
  useArrival(ref, () => setStep(0), () => setStep(2));
  const { at, text: status } = text.steps[step];
  return (
    <div ref={ref} className={styles.cloud}>
      <p className={styles.places}>
        <span>{text.from}<b>{100 - at} %</b></span>
        <span>{text.to}<b>{at} %</b></span>
      </p>
      {/* Cien visitas en columnas de cinco, desde el lado de la nube. */}
      <div aria-hidden="true" className={styles.visits}>
        {VISITS.map((i) => <i key={i} data-on={99 - i < at || undefined} style={{ "--late": (99 - i) % 50 } as CSSProperties} />)}
      </div>
      <div role="group" aria-label={text.share} className={styles.steps}>
        {text.steps.map((item, i) => (
          <button key={item.at} type="button" aria-pressed={i === step} onClick={() => setStep(i)}>{item.at} %</button>
        ))}
      </div>
      <p className={styles.status}><b aria-live="polite">{status}</b> {text.back}</p>
    </div>
  );
}
