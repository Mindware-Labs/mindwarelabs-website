"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { useEffect } from "react";

/* Coreografía de la portada. Las secciones solo declaran atributos:
   `data-rise` (titular por palabras), `data-ink` (texto que se entinta al
   leer), `data-steps` (avance del proceso) y `data-gallery` (recorrido
   horizontal). Todo parte de un contenido ya visible y se revierte al salir. */
export function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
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
            scrollTrigger: { trigger: text, start: "top 78%", end: "bottom 52%", scrub: 0.4 },
          }),
        });
      });
    });

    /* Progreso del proceso: informa de la etapa, también sin animaciones. */
    media.add("(width >= 56rem) and (orientation: landscape)", () => {
      const names = gsap.utils.toArray<HTMLElement>("[data-step-name]");
      const steps = document.querySelector("[data-steps]");
      if (!steps) return;
      ScrollTrigger.create({
        trigger: steps, start: "top 5rem", end: "bottom top",
        onToggle: ({ isActive }) => steps.querySelector("[data-steps-rail]")?.toggleAttribute("data-stuck", isActive),
      });
      gsap.fromTo("[data-step-line]", { scaleX: 0 }, {
        scaleX: 1, ease: "none",
        scrollTrigger: {
          trigger: steps, start: "top 60%", end: "bottom 60%", scrub: true,
          onUpdate: ({ progress }) => names.forEach((name, i) => name.toggleAttribute("data-on", progress >= i / names.length && progress > 0)),
        },
      });
    });

    media.add("(width >= 56rem) and (orientation: landscape) and (height >= 34rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.12 });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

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
        if (gallery && onFocus) gallery.removeEventListener("focusin", onFocus);
        if (gallery) {
          delete gallery.dataset.horizontal;
          gallery.style.removeProperty("--travel");
        }
      };
    });

    /* Las luces del hero no terminan nunca: fuera de pantalla obligarían a
       recalcular estilos en cada fotograma del desplazamiento. */
    const hero = document.querySelector<HTMLElement>("main > .home-hero");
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
