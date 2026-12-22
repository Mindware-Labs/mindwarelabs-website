import { Minus, Plus, Search, ShoppingBag } from "lucide-react";
import type { ProjectsMessages } from "@/lib/projects";
import { Scene } from "./Scene";
import styles from "./screens.module.css";

function Lamp() {
  return (
    <svg viewBox="0 0 80 100" className={styles.object}>
      <path d="M28 14h24l14 34H14Z" fill="var(--color-plum-500)" />
      <path d="M28 14h9L31 48H14Z" fill="var(--color-plum-450)" />
      <path d="M38 48h4v36h-4Z" fill="var(--color-plum-700)" />
      <ellipse cx="40" cy="86" rx="17" ry="4.5" fill="var(--color-plum-700)" />
    </svg>
  );
}

function Vase() {
  return (
    <svg viewBox="0 0 80 100" className={styles.object}>
      <path d="M33 20h14v10c0 8 17 14 17 34 0 16-10 26-24 26S16 80 16 64c0-20 17-26 17-34Z" fill="var(--color-plum-300)" />
      <path d="M33 20h6c0 24-13 22-13 46 0 12 5 20 12 24-13-1-22-11-22-26 0-20 17-26 17-34Z" fill="var(--color-plum-200)" />
      <ellipse cx="40" cy="20" rx="7" ry="2.2" fill="var(--color-plum-700)" />
    </svg>
  );
}

function Stool() {
  return (
    <svg viewBox="0 0 80 100" className={styles.object}>
      <path d="m24 40-8 48h5l9-48Zm32 0 8 48h-5l-9-48ZM38 40h4v44h-4Z" fill="var(--color-plum-700)" />
      <rect x="12" y="30" width="56" height="12" rx="6" fill="var(--color-plum-450)" />
      <rect x="12" y="30" width="56" height="5" rx="2.5" fill="var(--color-plum-300)" />
    </svg>
  );
}

type Text = ProjectsMessages["items"]["store"]["screen"];

export function Store({ text }: { text: Text }) {
  const goods = [
    { name: text.goods.lamp, price: "$84", Shape: Lamp },
    { name: text.goods.vase, price: "$46", Shape: Vase },
    { name: text.goods.stool, price: "$120", Shape: Stool },
  ];

  return (
    <Scene ground={styles.mist}>
      <div className={`${styles.window} ${styles.store}`}>
        <div className={styles.storeBar}>
          <b>Casa Olmo</b>
          {text.sections.map((name) => <span key={name}>{name}</span>)}
          <i><Search /><ShoppingBag /></i>
        </div>
        <div className={styles.storeLead}>
          <p>{text.lead[0]}<br />{text.lead[1]}</p>
          <Lamp />
        </div>
        <div className={styles.goods}>
          {goods.map(({ name, price, Shape }) => (
            <div key={name}>
              <span className={styles.good}><Shape /></span>
              <p>{name}</p>
              <small>{price}</small>
            </div>
          ))}
        </div>
      </div>
      <div className={`${styles.phone} ${styles.cart}`}>
        <h4>{text.cart}</h4>
        {goods.slice(0, 2).map(({ name, price, Shape }) => (
          <div key={name} className={styles.line}>
            <span className={styles.good}><Shape /></span>
            <div>
              <p>{name}</p>
              <small>{price}</small>
              <em><Minus />1<Plus /></em>
            </div>
          </div>
        ))}
        <div className={styles.total}><span>{text.total}</span><b>$130</b></div>
        <div className={styles.pay}>{text.pay}</div>
      </div>
    </Scene>
  );
}
