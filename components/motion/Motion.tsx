"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { useEffect } from "react";
import { diveSpan, HANDOFF, LAST_TURN, pageTop, portalAt, TURN } from "./scenes";

/* Distancia, en alturas de ventana, entre un bloque de Servicios y el panel que
   sube: a la que empieza a apagarse y a la que ya no se ve. */
const FADE = { from: 0.23, to: 0.07 };

/* Coreografía de la portada. Las secciones solo declaran atributos:
   `data-rise` (titular por palabras), `data-ink` (texto que se entinta al
   leer), `data-dive` (entrada en el cerebro), `data-stack` (paneles que se
   apilan), `data-piece` (pieza que se incorpora), `data-fade` (bloque de un panel que se
   apaga entero antes de quedar cubierto), `data-steps` (avance del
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
          /* Termina antes de que el panel se asiente, aunque la pieza quede baja. */
          scrollTrigger: { trigger: piece, start: "top bottom", end: "top 58%", scrub: true },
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
      const room = document.querySelector<HTMLElement>("[data-room]");
      const stages = gsap.utils.toArray<HTMLElement>("li", room);
      room?.toggleAttribute("data-roomed", true);
      const at = (edge: number) => `top ${edge * 100}%`;
      const rails = gsap.utils.toArray<HTMLElement>("[data-rail]");
      /* Una sola cuenta por barra: con una animación de entrada y otra de salida,
         un salto largo dejaba la barra encima de otra sección. */
      let edges: number[] = [];
      const share = (from: number, to: number, value: number) => gsap.utils.clamp(0, 1, (from - value) / (from - to));
      const ink = () => rails.forEach((rail, i) => {
        const [top, bottom] = [edges[i], edges[i + 1]].map((edge) => (edge - scrollY) / innerHeight);
        const enter = i === 0 ? share(0, -0.08, top) : share(0.51, 0.43, top);
        const exit = i === rails.length - 1 ? share(1.04, 0.92, bottom) : share(0.57, 0.49, bottom);
        rail.style.opacity = String(enter * (1 - exit));
        rail.style.visibility = enter * (1 - exit) > 0 ? "" : "hidden";
      });
      ScrollTrigger.create({
        trigger: room, start: "top bottom", end: "bottom top", onUpdate: ink,
        onRefresh: () => {
          edges = [...stages.map(pageTop), room ? pageTop(room) + room.offsetHeight : 0];
          ink();
        },
      });
      /* La ventana entera cambia de luz mientras la figura se transforma. */
      gsap.utils.toArray<HTMLElement>("[data-light]", room).forEach((light, i) => {
        if (i === 0) return;
        const next = stages[i];
        const trigger = next ?? room;
        const [start, end] = next ? [at(TURN.from), at(TURN.to)] : [`bottom ${LAST_TURN.from * 100}%`, `bottom ${LAST_TURN.to * 100}%`];
        gsap.fromTo(light, { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { trigger, start, end, scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-step-text]").forEach((text) => {
        const stage = text.closest("li");
        gsap.fromTo(text, { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { trigger: stage, start: "top 44%", end: "top 20%", scrub: true } });
        gsap.fromTo(text, { autoAlpha: 1 }, { autoAlpha: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: stage, start: "bottom 88%", end: "bottom 64%", scrub: true } });
      });
      return () => {
        room?.removeAttribute("data-roomed");
        rails.forEach((rail) => { rail.style.opacity = rail.style.visibility = ""; });
      };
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
      /* Borde inferior de un bloque en la ventana, con su panel ya fijo. */
      const bottomIn = (block: HTMLElement, panel: HTMLElement) => {
        let bottom = block.offsetHeight + Math.min(0, window.innerHeight - panel.offsetHeight);
        for (let node: HTMLElement | null = block; node && node !== panel; node = node.offsetParent as HTMLElement | null) bottom += node.offsetTop;
        return bottom;
      };
      /* Un control apagado o tapado por otro panel ya está «en pantalla»: al
         enfocarlo con el teclado hay que volver a su sitio. */
      const uncover = (event: FocusEvent) => {
        const panel = panels.find((item) => item.contains(event.target as Node));
        const next = panel?.nextElementSibling;
        if (!panel || !next || !(event.target as HTMLElement).matches(":focus-visible")) return;
        const block = (event.target as HTMLElement).closest<HTMLElement>("[data-fade]") ?? panel;
        if (next.getBoundingClientRect().top < bottomIn(block, panel) + FADE.from * window.innerHeight) lenis.scrollTo(pageTop(panel), { immediate: true });
      };
      if (stack) {
        stack.dataset.stacked = "";
        stick();
        ScrollTrigger.addEventListener("refreshInit", stick);
        stack.addEventListener("focusin", uncover);
        /* El primero llega como una tarjeta y se abre hasta los bordes. */
        const opened = panels[0];
        const inside = opened.querySelector<HTMLElement>("[data-panel-content]")!;
        const corner = () => getComputedStyle(opened).borderTopLeftRadius;
        /* El margen de la tarjeta sigue al de su contenido: nunca lo recorta. */
        const inset = () => inside.offsetLeft + inside.offsetWidth * 0.07 - 48;
        gsap.timeline({
          defaults: { ease: "power1.inOut", duration: 1 },
          scrollTrigger: { trigger: opened, start: "top bottom", end: "top 10%", scrub: true, invalidateOnRefresh: true },
        })
          .fromTo(opened, { clipPath: () => `inset(0px ${inset()}px 0px ${inset()}px round ${corner()} ${corner()} 0px 0px)` }, { clipPath: () => `inset(0px 0px 0px 0px round ${corner()} ${corner()} 0px 0px)` }, 0)
          .fromTo(inside, { scale: 0.86, transformOrigin: "50% 30%" }, { scale: 1 }, 0);
        panels.slice(0, -1).forEach((panel, i) => {
          /* Cada bloque se apaga entero antes de que lo alcance el panel que sube:
             primero lo de abajo, al final el título. */
          panel.querySelectorAll<HTMLElement>("[data-fade]").forEach((block) => {
            const edge = (gap: number) => () => `top ${bottomIn(block, panel) + gap * window.innerHeight}px`;
            gsap.fromTo(block, { opacity: 1 }, {
              opacity: 0, ease: "none", immediateRender: false,
              scrollTrigger: { trigger: panels[i + 1], start: edge(FADE.from), end: edge(FADE.to), scrub: true, invalidateOnRefresh: true },
            });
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
