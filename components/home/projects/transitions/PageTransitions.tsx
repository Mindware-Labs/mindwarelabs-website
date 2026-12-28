/* El muro y los artículos son documentos distintos. El navegador conserva la
   vista anterior mientras carga la nueva y estos guiones le dicen qué
   trayecto es. Los estilos de cada trayecto están en esta misma carpeta. */

/* La animación nunca retiene la lectura: el primer gesto de desplazamiento la
   termina y la página nueva responde desde ese momento. */
const yieldToScroll = `
  addEventListener("pagereveal", ({ viewTransition }) => {
    if (!viewTransition) return;
    const listening = new AbortController();
    const options = { passive: true, capture: true, signal: listening.signal };
    const finish = () => {
      listening.abort();
      viewTransition.skipTransition();
    };
    const keys = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "];
    addEventListener("wheel", finish, options);
    addEventListener("touchstart", finish, options);
    addEventListener("keydown", ({ key }) => { if (keys.includes(key)) finish(); }, options);
    /* Terminarla antes de que empiece rechaza su promesa: no es un error. */
    viewTransition.ready.catch(() => {});
    viewTransition.finished.finally(() => listening.abort());
  });
`;

/* Al llegar. El salto de ancla nativo puede ocurrir después de medir la
   captura: el muro, o la sección de contacto, se coloca antes de la primera
   pintura. Atrás y Adelante conservan la posición que restaura el navegador.
   Entre artículos, el de origen es ahora el vecino en sentido contrario, y la
   captura anterior se mantiene mientras se prepara la nueva, con un límite para
   que una imagen lenta nunca bloquee la navegación. El logo lleva al principio
   de la portada: la captura no tiene adónde viajar. */
const reveal = `
  addEventListener("pagereveal", (event) => {
    const transition = event.viewTransition;
    if (!transition) return;
    const activation = window.navigation?.activation;
    if (["#projects", "#contact"].includes(location.hash) && activation?.navigationType !== "traverse") {
      document.querySelector(location.hash)?.scrollIntoView({ behavior: "instant" });
    }

    const from = activation?.from?.url || document.referrer;
    if (!from || !transition.types || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const previous = new URL(from);
    if (previous.origin !== location.origin) return;
    /* A Contacto se llega como desde el pie de la portada. Ver \`passage.css\`. */
    if (location.hash === "#contact" && activation?.navigationType !== "traverse") {
      transition.types.add("passage");
      return;
    }
    const article = document.querySelector("[data-shot]");
    if (previous.pathname === "/" && article) {
      transition.types.add("project-open");
      return;
    }
    if (location.hash === "#projects" && document.querySelector("[data-note][data-active] [data-open]")?.pathname === previous.pathname) {
      transition.types.add("project-return");
      return;
    }
    if (!article) {
      if (previous.pathname !== "/" && !new URLSearchParams(location.search).has("project")) transition.types.add("project-away");
      return;
    }

    for (const link of document.querySelectorAll("[data-project-header] nav a")) {
      if (link.pathname !== previous.pathname) continue;
      transition.types.add("project-change");
      if (link.rel === "next") transition.types.add("project-previous");

      const image = article.querySelector("img");
      if (image && !image.complete) {
        transition.types.add("project-wait");
        const resume = () => {
          clearTimeout(timeout);
          transition.types.delete("project-wait");
        };
        const timeout = setTimeout(resume, 450);
        image.decode().then(resume, resume);
      }
      break;
    }
  });
`;

/* Al salir. La captura solo viaja si está centrada y a la vista. */
const swap = `
  addEventListener("pageswap", (event) => {
    if (!event.viewTransition) return;
    const shot = document.querySelector("[data-shot], [data-panel][data-active]");
    if (!shot) return;
    const rect = shot.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight && Math.abs(rect.left + rect.width / 2 - document.documentElement.clientWidth / 2) < 4) return;
    shot.style.viewTransitionName = "none";
    event.viewTransition.finished.finally(() => { shot.style.viewTransitionName = ""; });
  });
`;

/* El navegador puede adelantar la carga al señalar uno de estos enlaces. */
const speculation = JSON.stringify({
  prefetch: [{
    where: { selector_matches: "a[data-open], a[data-return], a[rel=next], a[rel=prev], [data-project-header] > a" },
    eagerness: "moderate",
  }],
});

export function PageTransitions() {
  return (
    <>
      <style>{`@view-transition { navigation: auto; }`}</style>
      <script dangerouslySetInnerHTML={{ __html: yieldToScroll + reveal + swap }} />
      <script type="speculationrules" dangerouslySetInnerHTML={{ __html: speculation }} />
    </>
  );
}
