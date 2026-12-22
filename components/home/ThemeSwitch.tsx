"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { chooseTheme, onThemeChange, THEME_CHOICES, themeChoice, watchTheme } from "@/lib/theme";
import type { Messages } from "@/lib/translations";
import styles from "./theme.module.css";

const ICONS = { light: Sun, dark: Moon, system: Monitor };

/* Selector de tema. El icono del botón lo decide el CSS con la elección escrita
   en `<html>`: ya es el correcto antes de hidratar. */
export function ThemeSwitch({ text }: { text: Messages["theme"] }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const choice = useSyncExternalStore(onThemeChange, themeChoice, () => "system");

  useEffect(watchTheme, []);

  const place = () => {
    const box = button.current?.getBoundingClientRect();
    if (!box || !menu.current) return;
    menu.current.style.top = `${box.bottom + 8}px`;
    menu.current.style.right = `${Math.max(12, document.documentElement.clientWidth - box.right)}px`;
  };
  const center = () => {
    const box = button.current?.getBoundingClientRect();
    return box && { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  };

  return (
    <div className={styles.theme}>
      <button ref={button} type="button" popoverTarget={id} aria-label={text.label} className={styles.button}>
        {THEME_CHOICES.map((name) => {
          const Icon = ICONS[name];
          return <Icon key={name} aria-hidden="true" strokeWidth={1.7} data-icon={name} />;
        })}
      </button>
      <div
        ref={menu}
        id={id}
        popover="auto"
        onBeforeToggle={(event) => { if (event.newState === "open") place(); }}
        onToggle={(event) => { if (event.newState === "open") menu.current?.querySelector<HTMLInputElement>("input:checked")?.focus(); }}
        className={styles.menu}
      >
        <fieldset>
          <legend className="sr-only">{text.label}</legend>
          {THEME_CHOICES.map((name) => {
            const Icon = ICONS[name];
            return (
              /* Con el puntero, elegir cierra; con las flechas se puede comparar. */
              <label key={name} className={styles.option} onClick={(event) => { if (event.detail > 0) menu.current?.hidePopover(); }}>
                <input type="radio" name={id} value={name} checked={choice === name} onChange={() => chooseTheme(name, center())} />
                <Icon aria-hidden="true" strokeWidth={1.7} />
                <span>{text[name]}</span>
              </label>
            );
          })}
        </fieldset>
      </div>
    </div>
  );
}
