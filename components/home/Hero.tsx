"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
import { mailtoHref } from "@/lib/site";
import { cn } from "@/lib/utils";

const ENTER = "motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-out motion-safe:starting:opacity-0";

export function Hero() {
  const { t } = useLang();

  return (
    <section
      aria-labelledby="hero-title"
      className="page-container flex flex-1 flex-col gap-y-8 pb-10 lg:page-grid lg:min-h-0 lg:grid-rows-1 lg:py-8"
    >
      <div className={cn(ENTER, "lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:self-center")}>
        <h1 id="hero-title" className="text-display">
          <span className="block text-foreground">{t.hero.headline}</span>{" "}
          <span className="block text-muted-foreground">{t.hero.headlineRest}</span>
        </h1>
        <p className="mt-6 max-w-text text-lead text-muted-foreground">{t.hero.lead}</p>
        <Button asChild variant="secondary" size="lg" className="mt-8 max-sm:w-full">
          <a href={mailtoHref(t.contact.mailSubject)}>
            {t.hero.cta}
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </a>
        </Button>
      </div>

      <div
        className={cn(
          ENTER,
          "order-first flex items-center justify-center lg:order-none lg:col-span-6 lg:col-start-7 lg:row-start-1",
        )}
      >
        <picture className="contents">
          <source type="image/avif" srcSet="/media/hero/relief.avif" width={1600} height={1600} />
          <img
            src="/media/hero/relief.webp"
            width={1600}
            height={1600}
            alt=""
            fetchPriority="high"
            decoding="async"
            className="min-w-0 max-h-full object-contain"
          />
        </picture>
      </div>
    </section>
  );
}
