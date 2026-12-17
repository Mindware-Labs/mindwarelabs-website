"use client";

import { useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
import { mailtoHref } from "@/lib/site";
import { cn } from "@/lib/utils";
import { HeroVideo, type VideoSource } from "./HeroVideo";
import styles from "./hero.module.css";

/* Encuadres horneados por app/dev/hero-render. Constante de módulo: el video
   elige su fuente a partir de esta lista y no debe cambiar entre renders. */
const MEDIA = "/media/hero";
const SOURCES: readonly VideoSource[] = [
  /* Desde xl: escena 2:1 con el objeto a la derecha y la mitad izquierda en
     blanco para el texto. */
  {
    media: "(min-width: 1280px)",
    mp4: `${MEDIA}/hero-stage.mp4`,
    poster: `${MEDIA}/hero-stage.webp`,
    width: 1920,
    height: 960,
  },
  {
    media: "(min-width: 768px)",
    mp4: `${MEDIA}/hero-wide.mp4`,
    poster: `${MEDIA}/hero-wide.webp`,
    width: 1600,
    height: 1000,
  },
  {
    mp4: `${MEDIA}/hero-square.mp4`,
    poster: `${MEDIA}/hero-square.webp`,
    width: 720,
    height: 720,
  },
];

/* La escena manda: el texto llega 350 ms después de que empiece. */
const TEXT_DELAY = 350;

/* Retrasos que se acortan palabra a palabra: se lee como una ola, no como un
   metrónomo. */
const wordDelay = (i: number) => Math.round((70 * (1 - 0.82 ** i)) / (1 - 0.82));
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function Hero() {
  const { lang, t } = useLang();
  const hero = t.hero;

  /* La entrada se ve una vez por visita. Si la persona cambia de idioma, el
     texto nuevo aparece en su sitio sin volver a animarse. */
  const [entrance, setEntrance] = useState({ lang, live: true });
  if (entrance.live && lang !== entrance.lang) setEntrance({ lang, live: false });

  const words = hero.headline.split(" ");
  const lastWord = wordDelay(words.length - 1);

  return (
    <section className="pb-section">
      <div className="relative">
        {/* Un solo bloque de texto: encima del video hasta xl; desde xl, dentro
            de la escena, en su mitad izquierda. La capa deja pasar el puntero
            para que el control del video siga respondiendo. */}
        <div className="page-container pt-6 xl:pointer-events-none xl:absolute xl:inset-0 xl:z-10 xl:flex xl:items-center xl:pt-0">
          <div
            className={cn(styles.text, "flex flex-col items-start xl:pointer-events-auto xl:w-1/2")}
            data-animate={entrance.live || undefined}
            style={{ "--base": `${TEXT_DELAY}ms` } as CSSProperties}
          >
            <h1 className="text-display text-foreground">
              <span className="sr-only">{hero.headline}</span>
              <span aria-hidden="true">
                {words.map((word, i) => (
                  <span key={`${lang}-${i}`}>
                    <span className={styles.mask}>
                      <span className={styles.word} style={delay(wordDelay(i))}>
                        {word}
                      </span>
                    </span>
                    {i < words.length - 1 ? " " : null}
                  </span>
                ))}
              </span>
            </h1>
            <p
              className={cn(styles.rise, "mt-6 max-w-text text-lead text-muted-foreground xl:max-w-md")}
              style={delay(Math.round(lastWord * 0.55))}
            >
              {hero.lead}
            </p>
            <div
              className={cn(styles.rise, "mt-8 max-sm:self-stretch")}
              style={delay(Math.round(lastWord * 0.85))}
            >
              <Button asChild size="lg" className="max-sm:w-full">
                <a href={mailtoHref(t.contact.mailSubject)}>{hero.cta}</a>
              </Button>
            </div>
          </div>
        </div>
        {/* El encuadre ya trae aire blanco encima del objeto: el margen es
            pequeño para que el objeto no quede lejos del botón. */}
        <div className="page-container-wide mt-2 md:mt-6 xl:mt-0">
          <HeroVideo
            sources={SOURCES}
            labels={{
              video: hero.video,
              pause: hero.pauseVideo,
              play: hero.playVideo,
              replay: hero.replayVideo,
            }}
            className="aspect-square md:aspect-16/10 xl:aspect-2/1"
          />
        </div>
      </div>
    </section>
  );
}
