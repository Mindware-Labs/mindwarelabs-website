"use client";

import { Eye, EyeOff } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import styles from "./fondo.module.css";

/* Envoltorio del selector de variantes de /fondo con un botón para ocultarlo
   y verlo todo sin la barra encima. Oculta, deja solo un botón redondo en la
   misma esquina inferior para recuperarla. El estado se guarda en la pestaña
   (sessionStorage) para que no vuelva a aparecer al cambiar de variante ni al
   recargar. `?ui=0` sigue quitándolo del todo para capturas. */
const STORAGE_KEY = "fondo:switcher-hidden";
const CHANGE_EVENT = "fondo:switcher-change";

/* sessionStorage como almacén externo: el servidor (y la hidratación) ven
   siempre la barra visible y el cliente lee el valor guardado justo después. */
function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}
const readHidden = () => sessionStorage.getItem(STORAGE_KEY) === "1";
const readHiddenOnServer = () => false;

function writeHidden(next: boolean) {
  sessionStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function SwitcherDock({
  children,
  label = "Variantes de fondo",
}: {
  children: React.ReactNode;
  label?: string;
}) {
  const hidden = useSyncExternalStore(subscribe, readHidden, readHiddenOnServer);
  const showRef = useRef<HTMLButtonElement>(null);
  const hideRef = useRef<HTMLButtonElement>(null);
  const userToggled = useRef(false);

  /* El foco sigue al control que queda visible, solo tras un clic del
     usuario: si no, el teclado se quedaría en un botón que acaba de ocultarse. */
  useEffect(() => {
    if (!userToggled.current) return;
    (hidden ? showRef : hideRef).current?.focus();
  }, [hidden]);

  const toggle = (next: boolean) => {
    userToggled.current = true;
    writeHidden(next);
  };

  return (
    <>
      <nav
        aria-label={label}
        className={styles.switcher}
        data-hidden={hidden ? "" : undefined}
        inert={hidden}
      >
        {children}
        <span className={styles.switcherDivider} aria-hidden="true" />
        <button
          ref={hideRef}
          type="button"
          className={styles.switcherHide}
          onClick={() => toggle(true)}
        >
          <EyeOff aria-hidden="true" size={16} strokeWidth={1.75} />
          Ocultar
        </button>
      </nav>

      <button
        ref={showRef}
        type="button"
        aria-label={`Mostrar ${label.toLowerCase()}`}
        title={`Mostrar ${label.toLowerCase()}`}
        className={styles.switcherShow}
        data-hidden={hidden ? undefined : ""}
        inert={!hidden}
        onClick={() => toggle(false)}
      >
        <Eye aria-hidden="true" size={18} strokeWidth={1.75} />
      </button>
    </>
  );
}
