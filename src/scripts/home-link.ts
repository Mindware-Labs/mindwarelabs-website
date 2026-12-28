import { detectLang } from "@/lib/detect-lang";
import { opensAside } from "./travel";

/* El logo lleva a `/`, sin idioma en la dirección. Si el navegador pide el mismo
   idioma que ya se ve, la portada no se vuelve a cargar: solo sube. */
export function mountHomeLink(link: HTMLAnchorElement) {
  link.addEventListener("click", (event) => {
    if (opensAside(event) || detectLang(navigator.languages.join(",")) !== document.documentElement.lang) return;
    event.preventDefault();
    if (location.pathname + location.search + location.hash !== "/") history.pushState(null, "", "/");
    scrollTo({ top: 0, behavior: "instant" });
  });
}
