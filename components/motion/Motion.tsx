"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { useEffect } from "react";
import { diveSpan, HANDOFF, pageTop, portalAt } from "./scenes";

/* Coreografía de la portada. Las secciones solo declaran atributos:
   `data-rise` (titular por palabras), `data-ink` (texto que se entinta al
   leer), `data-dive` (entrada en el cerebro), `data-stack` (paneles que se
   apilan), `data-piece` (pieza que se incorpora), `data-steps` (avance del
   proceso) y `data-exit` (texto que se va antes de tocar el borde). Todo parte de un contenido ya visible y se revierte al salir. */
export function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      /* Inmersión en el cerebro. `stage.ts` mueve la nube con la misma cuenta. */
      const scene = document.querySelector<HTMLElement>("[data-dive]");
      const pin = () => {
        const pinned = diveSpan()?.pinned;
        pinned?.style.setProperty("--pin-top", `${Math.min(0, window.innerHeight - pinned.offsetHeight)}px`);
      };
      if (scene) {
        pin();
        ScrollTrigger.addEventListener("refreshInit", pin);
        const visual = scene.querySelector("[data-hero-visual]");
        const rings = gsap.utils.toArray<HTMLElement>("[data-portal]", scene);
        gsap.timeline({
          defaults: { ease: "power2.in" },
          scrollTrigger: {
            trigger: scene, start: () => diveSpan()?.start ?? 0, end: "bottom bottom", scrub: true,
            onUpdate: ({ progress }) => {
              visual?.toggleAttribute("data-relieved", progress > 0.004);
              rings.forEach((ring) => { ring.style.transform = `scale(${portalAt(progress, Number(ring.dataset.portal))})`; });
            },
          },
        })
          .fromTo(gsap.utils.toArray("[data-leave]", scene), { x: 0, autoAlpha: 1 }, { x: "-5vw", autoAlpha: 0, duration: 0.12, stagger: 0.012, immediateRender: false }, 0)
          /* El cerebro del hero cede su sitio a la nube, que ya está detrás. */
          .fromTo("[data-hero-visual]", { autoAlpha: 1 }, { autoAlpha: 0, duration: HANDOFF * 0.55, ease: "none", immediateRender: false }, HANDOFF * 0.35)
          .to({}, { duration: 0.66 }, 0.34);
      }

      gsap.utils.toArray<HTMLElement>("[data-piece]").forEach((piece) => {
        gsap.from(piece, {
          y: 130, rotateX: -16, scale: 0.9, transformPerspective: 1500, transformOrigin: "50% 0%", ease: "power2.out",
          scrollTrigger: { trigger: piece, start: "top bottom", end: "top 42%", scrub: true },
        });
      });

      /* Cada renglón se desvanece al llegar arriba, antes de que el borde de la
         ventana lo parta. Los paneles fijos tienen su propia salida. */
      const leave = (text: HTMLElement, lines: Element[]) => {
        if (text.closest("[data-stack]")) return;
        const section = text.closest("section") ?? text;
        /* Donde lo deja un enlace a su sección tiene que verse entero. */
        const from = (line: Element) => Math.max(0, Math.min(innerHeight * 0.09, line.getBoundingClientRect().top - section.getBoundingClientRect().top - 4));
        lines.forEach((line) => {
          gsap.fromTo(line, { opacity: 1 }, { opacity: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: line, start: () => `top ${from(line)}px`, end: () => `top ${from(line) - innerHeight * 0.08}px`, scrub: true, invalidateOnRefresh: true } });
        });
      };
      gsap.utils.toArray<HTMLElement>("[data-exit]").forEach((text) => leave(text, [text]));

      gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((title) => {
        SplitText.create(title, {
          type: "lines,words", mask: "words", wordsClass: "rise", autoSplit: true,
          onSplit: ({ lines, words }) => {
            leave(title, lines);
            /* Aparece cuando cabe entero en la ventana. */
            return gsap.from(words, {
              yPercent: 112, rotate: 4, transformOrigin: "0 100%", duration: 1.1, ease: "expo.out", stagger: 0.07,
              scrollTrigger: { trigger: title, start: "bottom 97%", once: true },
            });
          },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-ink]").forEach((text) => {
        SplitText.create(text, {
          type: "lines,words", autoSplit: true,
          onSplit: ({ lines, words }) => {
            leave(text, lines);
            return gsap.from(words, {
              opacity: 0.16, ease: "none", stagger: 0.1,
              scrollTrigger: { trigger: text, start: "top 88%", end: "bottom 70%", scrub: 0.4 },
            });
          },
        });
      });
      return () => ScrollTrigger.removeEventListener("refreshInit", pin);
    });

    /* Progreso del proceso: informa de la etapa, también sin animaciones. */
    media.add("(width >= 56rem) and (orientation: landscape)", () => {
      const steps = document.querySelector("[data-steps]");
      if (!steps) return;
      gsap.fromTo("[data-step-line]", { scaleX: 0 }, {
        scaleX: 1, ease: "none",
        scrollTrigger: { trigger: steps, start: "top top", end: "bottom bottom", scrub: true },
      });
    });

    /* El texto de cada etapa queda fijo junto a su figura: aparece cuando la
       figura ya está formada y se va antes de tocar la barra o el borde. */
    media.add("(width >= 56rem) and (orientation: landscape) and (prefers-reduced-motion: no-preference)", () => {
      /* La barra entra y sale entera: el borde de la sección no la parte. */
      const rails = gsap.utils.toArray<HTMLElement>("[data-rail]");
      const [first, last] = [rails[0], rails.at(-1)];
      if (first && last) {
        gsap.fromTo(first, { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { trigger: first.closest("li"), start: "top top", end: "top -8%", scrub: true } });
        gsap.fromTo(last, { autoAlpha: 1 }, { autoAlpha: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: last.closest("li"), start: "bottom 34%", end: "bottom 14%", scrub: true } });
      }
      gsap.utils.toArray<HTMLElement>("[data-step-text]").forEach((text) => {
        const stage = text.closest("li");
        gsap.fromTo(text, { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { trigger: stage, start: "top 58%", end: "top 26%", scrub: true } });
        gsap.fromTo(text, { autoAlpha: 1 }, { autoAlpha: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: stage, start: "bottom 88%", end: "bottom 64%", scrub: true } });
      });
    });

    media.add("(width >= 56rem) and (orientation: landscape) and (height >= 34rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ autoRaf: false, lerp: 0.12 });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      /* Paneles de Servicios. Uno más alto que la ventana se fija por su base,
         para que se lea entero antes de quedar cubierto. */
      const stack = document.querySelector<HTMLElement>("[data-stack]");
      const panels = Array.from(stack?.children ?? []) as HTMLElement[];
      const stick = () => panels.forEach((panel) => {
        panel.style.setProperty("--stick", `${Math.min(0, window.innerHeight - panel.offsetHeight)}px`);
      });
      /* Un control tapado por otro panel ya está «en pantalla»: al enfocarlo con
         el teclado hay que volver a su sitio. */
      const uncover = (event: FocusEvent) => {
        const panel = panels.find((item) => item.contains(event.target as Node));
        const next = panel?.nextElementSibling;
        if (!panel || !next || !(event.target as HTMLElement).matches(":focus-visible")) return;
        if (next.getBoundingClientRect().top < (event.target as HTMLElement).getBoundingClientRect().bottom) lenis.scrollTo(pageTop(panel), { immediate: true });
      };
      if (stack) {
        stack.dataset.stacked = "";
        stick();
        ScrollTrigger.addEventListener("refreshInit", stick);
        stack.addEventListener("focusin", uncover);
        panels.slice(0, -1).forEach((panel, i) => {
          /* Su contenido se retira mientras sube el siguiente, que trae un borde suave. */
          gsap.fromTo(panel.querySelector("[data-panel-content]"), { opacity: 1 }, {
            opacity: 0, ease: "none",
            scrollTrigger: {
              trigger: panels[i + 1], start: "top 72%", end: "top 24%", scrub: true,
            },
          });
          ScrollTrigger.create({
            trigger: panels[i + 1], start: "top bottom", end: "top top",
            /* Cubierto: no se pinta, pero el teclado aún puede volver a él. */
            onLeave: () => { panel.style.opacity = "0"; },
            onEnterBack: () => { panel.style.opacity = ""; },
          });
        });
      }

      /* El muro de proyectos coloca la página en la parada elegida. */
      const onJump = (event: Event) => {
        event.preventDefault();
        lenis.scrollTo((event as CustomEvent<number>).detail, { immediate: true, force: true });
      };
      window.addEventListener("pagejump", onJump);
      /* Un enlace a otra sección corta la inercia que quede. */
      const onHalt = () => {
        lenis.stop();
        lenis.start();
      };
      window.addEventListener("pagehalt", onHalt);
      return () => {
        lenis.destroy();
        gsap.ticker.remove(tick);
        window.removeEventListener("pagejump", onJump);
        window.removeEventListener("pagehalt", onHalt);
        ScrollTrigger.removeEventListener("refreshInit", stick);
        stack?.removeEventListener("focusin", uncover);
        if (stack) delete stack.dataset.stacked;
        panels.forEach((panel) => { panel.style.opacity = ""; });
      };
    });

    /* Las luces del hero no terminan nunca: fuera de pantalla obligarían a
       recalcular estilos en cada fotograma del desplazamiento. */
    const hero = document.querySelector<HTMLElement>("[data-dive]");
    const watcher = new IntersectionObserver(([entry]) => hero?.toggleAttribute("data-away", !entry.isIntersecting));
    if (hero) watcher.observe(hero);

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    /* Al llegar con ancla, la inmersión y los paneles cambian la altura previa. */
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    return () => {
      watcher.disconnect();
      media.revert();
    };
  }, []);

  return null;
}
