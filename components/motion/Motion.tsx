"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { useEffect } from "react";
import { diveSpan, pageTop, portalAt } from "./scenes";

/* Coreografía de la portada. Las secciones solo declaran atributos:
   `data-rise` (titular por palabras), `data-ink` (texto que se entinta al
   leer), `data-dive` (entrada en el cerebro), `data-stack` (paneles que se
   apilan), `data-piece` (pieza que se incorpora), `data-steps` (avance del
   proceso), `data-gallery` (recorrido horizontal), `data-expand` (fondo que se
   abre) y `data-sign` (firma del pie). Todo parte de un contenido ya visible y se revierte al salir. */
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
        const rings = gsap.utils.toArray<HTMLElement>("[data-portal]", scene);
        gsap.timeline({
          defaults: { ease: "power2.in" },
          scrollTrigger: {
            trigger: scene, start: () => diveSpan()?.start ?? 0, end: "bottom bottom", scrub: true,
            onUpdate: ({ progress }) => rings.forEach((ring) => {
              ring.style.transform = `scale(${portalAt(progress, Number(ring.dataset.portal))})`;
            }),
          },
        })
          .fromTo(gsap.utils.toArray("[data-leave]", scene), { x: 0, autoAlpha: 1 }, { x: "-24vw", autoAlpha: 0, duration: 0.2, stagger: 0.025, immediateRender: false }, 0)
          /* Sin WebGL el póster se apaga aquí; con él ya está oculto. */
          .fromTo("[data-hero-visual]", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2, immediateRender: false }, 0.14)
          .to({}, { duration: 0.66 }, 0.34);
      }

      gsap.utils.toArray<HTMLElement>("[data-piece]").forEach((piece) => {
        gsap.from(piece, {
          y: 130, rotateX: -16, scale: 0.9, transformPerspective: 1500, transformOrigin: "50% 0%", ease: "power2.out",
          scrollTrigger: { trigger: piece, start: "top bottom", end: "top 42%", scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-expand]").forEach((ground) => {
        gsap.fromTo(ground, { clipPath: "inset(0% 8% 0% 8% round 72px 72px 0px 0px)" }, {
          clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", ease: "none",
          scrollTrigger: { trigger: ground, start: "top bottom", end: "top 12%", scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-sign]").forEach((sign) => {
        SplitText.create(sign, {
          type: "chars", autoSplit: true,
          onSplit: ({ chars }) => gsap.from(chars, {
            yPercent: 115, ease: "power3.out", stagger: { each: 0.05, from: "center" },
            scrollTrigger: { trigger: sign, start: "top bottom", end: "bottom bottom", scrub: 0.5 },
          }),
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((title) => {
        SplitText.create(title, {
          type: "words", mask: "words", wordsClass: "rise", autoSplit: true,
          onSplit: ({ words }) => gsap.from(words, {
            yPercent: 112, rotate: 4, transformOrigin: "0 100%", duration: 1.1, ease: "expo.out", stagger: 0.07,
            scrollTrigger: { trigger: title, start: "top 86%", once: true },
          }),
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-ink]").forEach((text) => {
        SplitText.create(text, {
          type: "words", autoSplit: true,
          onSplit: ({ words }) => gsap.from(words, {
            opacity: 0.16, ease: "none", stagger: 0.1,
            scrollTrigger: { trigger: text, start: "top 88%", end: "bottom 70%", scrub: 0.4 },
          }),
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

    media.add("(width >= 56rem) and (orientation: landscape) and (height >= 34rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.12 });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      /* Paneles de Servicios. Uno más alto que la ventana se fija por su base,
         para que se lea entero antes de quedar cubierto. */
      const stack = document.querySelector<HTMLElement>("[data-stack]");
      const panels = Array.from(stack?.children ?? []) as HTMLElement[];
      const stick = () => panels.forEach((panel) => panel.style.setProperty("--stick", `${Math.min(0, window.innerHeight - panel.offsetHeight)}px`));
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
          gsap.fromTo(panel, { scale: 1 }, {
            scale: 0.92, transformOrigin: "50% 100%", ease: "none",
            scrollTrigger: {
              trigger: panels[i + 1], start: "top bottom", end: "top top", scrub: true,
              /* Cubierto: no se pinta, pero el teclado aún puede volver a él. */
              onLeave: () => { panel.style.opacity = "0"; },
              onEnterBack: () => { panel.style.opacity = ""; },
            },
          });
        });
      }

      const gallery = document.querySelector<HTMLElement>("[data-gallery]");
      const track = gallery?.querySelector<HTMLElement>("[data-gallery-track]");
      let onFocus: ((event: FocusEvent) => void) | undefined;
      const travel = () => Math.max(0, (track?.scrollWidth ?? 0) - document.documentElement.clientWidth);
      const size = () => gallery?.style.setProperty("--travel", `${travel()}px`);
      if (gallery && track) {
        gallery.dataset.horizontal = "";
        size();
        ScrollTrigger.addEventListener("refreshInit", size);
        const slide = gsap.to(track, {
          x: () => -travel(), ease: "none",
          scrollTrigger: { trigger: gallery, start: "top top", end: () => `+=${travel()}`, scrub: true, invalidateOnRefresh: true },
        });
        gallery.querySelectorAll<HTMLElement>("[data-gallery-mobile]").forEach((image) => {
          gsap.fromTo(image, { yPercent: 26 }, {
            yPercent: -8, ease: "none",
            scrollTrigger: { trigger: image.parentElement, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
          });
        });
        /* El fondo recoge la lavanda de Entrega y la entrega clara a Estudio. */
        const css = getComputedStyle(document.documentElement);
        const tint = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
        gsap.timeline({ defaults: { ease: "none", duration: 1 }, scrollTrigger: { trigger: gallery, start: "top top", end: () => `+=${travel()}`, scrub: true } })
          .fromTo("[data-gallery-view]", { backgroundColor: tint("plum-200") }, { backgroundColor: tint("plum-200"), duration: 0.6 })
          .to("[data-gallery-view]", { backgroundColor: tint("white") })
          .to("[data-gallery-view]", { backgroundColor: tint("plum-100") })
          .to("[data-gallery-view]", { backgroundColor: tint("plum-50") });
        gallery.querySelectorAll<HTMLElement>("[data-gallery-item]").forEach((item) => {
          gsap.from(item, {
            rotate: 5, y: 90, scale: 0.86, transformOrigin: "0% 100%", ease: "power1.out",
            scrollTrigger: { trigger: item, containerAnimation: slide, start: "left 108%", end: "left 48%", scrub: true },
          });
        });
        gallery.querySelectorAll<HTMLElement>("[data-gallery-screen]").forEach((image) => {
          gsap.fromTo(image, { xPercent: 5, scale: 1.1 }, {
            xPercent: -3, scale: 1.1, transformOrigin: "50% 50%", ease: "none",
            scrollTrigger: { trigger: image.parentElement, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
          });
        });
        /* Con teclado, llevar a la vista el proyecto enfocado. */
        onFocus = (event) => {
          const item = (event.target as HTMLElement).closest("li");
          if (!item || !(event.target as HTMLElement).matches(":focus-visible")) return;
          const left = item.getBoundingClientRect().left - track.getBoundingClientRect().left;
          const offset = Math.min(travel(), Math.max(0, left - (window.innerWidth - item.offsetWidth) / 2));
          lenis.scrollTo(gallery.getBoundingClientRect().top + window.scrollY + offset, { immediate: true });
        };
        gallery.addEventListener("focusin", onFocus);
      }
      return () => {
        lenis.destroy();
        gsap.ticker.remove(tick);
        ScrollTrigger.removeEventListener("refreshInit", size);
        ScrollTrigger.removeEventListener("refreshInit", stick);
        stack?.removeEventListener("focusin", uncover);
        if (stack) delete stack.dataset.stacked;
        panels.forEach((panel) => { panel.style.opacity = ""; });
        if (gallery && onFocus) gallery.removeEventListener("focusin", onFocus);
        if (gallery) {
          delete gallery.dataset.horizontal;
          gallery.style.removeProperty("--travel");
        }
      };
    });

    /* Las luces del hero no terminan nunca: fuera de pantalla obligarían a
       recalcular estilos en cada fotograma del desplazamiento. */
    const hero = document.querySelector<HTMLElement>("[data-dive]");
    const watcher = new IntersectionObserver(([entry]) => hero?.toggleAttribute("data-away", !entry.isIntersecting));
    if (hero) watcher.observe(hero);

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    /* Al llegar con ancla, el recorrido horizontal cambia la altura previa. */
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    return () => {
      watcher.disconnect();
      media.revert();
    };
  }, []);

  return null;
}
