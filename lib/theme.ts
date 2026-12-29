/* Tema de la web. La elección (`light`, `dark` o `system`) se guarda; el tema
   resultante se escribe en `<html data-theme>` y los colores salen de
   globals.css. Quien necesite reaccionar escucha `THEME_EVENT`. */

export const THEME_CHOICES = ["light", "dark", "system"] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];

const STORAGE_KEY = "mindware-theme";
const THEME_EVENT = "themechange";
/* Los mismos fondos que `--ground`, para la barra del navegador. */
export const THEME_COLOR = { light: "#ffffff", dark: "#120e17" } as const;

const BAR_ID = "theme-bar";

/* Se ejecuta antes del primer pintado: sin esto se vería un tema y luego otro. */
export const THEME_SCRIPT = `(() => {
  let choice = null;
  try { choice = localStorage.getItem("${STORAGE_KEY}"); } catch {}
  if (choice !== "light" && choice !== "dark") choice = "system";
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const root = document.documentElement;
  root.dataset.themeChoice = choice;
  root.dataset.theme = dark ? "dark" : "light";
  if (choice !== "system") {
    const bar = document.createElement("meta");
    bar.id = "${BAR_ID}";
    bar.name = "theme-color";
    bar.content = dark ? "${THEME_COLOR.dark}" : "${THEME_COLOR.light}";
    document.head.prepend(bar);
  }
})()`;

/* Las pruebas ejecutan las escenas sin documento. */
export const isDark = () => globalThis.document?.documentElement?.dataset?.theme === "dark";
export const themeChoice = () => (document.documentElement.dataset.themeChoice ?? "system") as ThemeChoice;

export function onThemeChange(listener: () => void) {
  window.addEventListener(THEME_EVENT, listener);
  return () => window.removeEventListener(THEME_EVENT, listener);
}

/* Una elección fija va delante de las etiquetas de layout.tsx, que siguen al
   dispositivo. Con «sistema» se quita. */
function paintBar(choice: ThemeChoice) {
  let bar = document.getElementById(BAR_ID) as HTMLMetaElement | null;
  if (choice === "system") return bar?.remove();
  if (!bar) {
    bar = Object.assign(document.createElement("meta"), { id: BAR_ID, name: "theme-color" });
    document.head.prepend(bar);
  }
  bar.content = THEME_COLOR[choice];
}

type Point = { x: number; y: number };

function apply(choice: ThemeChoice, origin?: Point) {
  const root = document.documentElement;
  const dark = choice === "dark" || (choice === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const theme = dark ? "dark" : "light";
  const write = () => {
    root.dataset.themeChoice = choice;
    root.dataset.theme = theme;
    paintBar(choice);
    window.dispatchEvent(new Event(THEME_EVENT));
  };
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!root.dataset.theme || root.dataset.theme === theme || still || !document.startViewTransition || document.hidden) return write();
  /* El tema nuevo se abre en círculo desde el selector, como el portal del
     hero. Si cambia el dispositivo, desde el centro. */
  const { x, y } = origin ?? { x: innerWidth / 2, y: innerHeight / 2 };
  root.style.setProperty("--theme-x", `${x}px`);
  root.style.setProperty("--theme-y", `${y}px`);
  root.style.setProperty("--theme-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  root.dataset.themeShift = "";
  const shift = document.startViewTransition(write);
  shift.ready.catch(() => {});
  shift.finished.finally(() => {
    if (root.dataset.theme === theme) delete root.dataset.themeShift;
  });
}

export function chooseTheme(choice: ThemeChoice, origin?: Point) {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    /* Sin almacenamiento, la elección dura lo que la visita. */
  }
  apply(choice, origin);
}

function stored(): ThemeChoice {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return THEME_CHOICES.find((choice) => choice === saved) ?? "system";
  } catch {
    return "system";
  }
}

/* Sigue al dispositivo mientras la elección sea «sistema» y a otras pestañas. */
export function watchTheme() {
  const device = window.matchMedia("(prefers-color-scheme: dark)");
  const onDevice = () => { if (themeChoice() === "system") apply("system"); };
  const onStorage = ({ key, newValue }: StorageEvent) => {
    if (key === STORAGE_KEY || key === null) apply(THEME_CHOICES.find((choice) => choice === newValue) ?? "system");
  };
  /* Una página que monta el navegador, como el 404 de un proyecto, no ejecuta
     el script inicial. */
  if (!document.documentElement.dataset.theme) apply(stored());
  device.addEventListener("change", onDevice);
  window.addEventListener("storage", onStorage);
  return () => {
    device.removeEventListener("change", onDevice);
    window.removeEventListener("storage", onStorage);
  };
}
