import newsreaderText from "@/app/fonts/newsreader-latin-italic-text.woff2?url";
import { EarlyFont } from "@/components/EarlyFont";
import { ContactSection } from "@/components/home/contact/ContactSection";
import { FaqSection } from "@/components/home/faq/FaqSection";
import { SiteFooter } from "@/components/home/footer/SiteFooter";
import { HomeHero } from "@/components/home/Hero";
import { Opening } from "@/components/home/Opening";
import { ProjectsSection } from "@/components/home/projects/wall/ProjectsSection";
import { Rehearsal } from "@/components/home/rehearsal/Rehearsal";
import { SiteHeader } from "@/components/home/SiteHeader";
import { requestLang } from "@/lib/request-lang";
import { messages } from "@/lib/translations";

export default async function Home({ searchParams }: PageProps<"/">) {
  const lang = await requestLang();
  const { nav, hero, footer } = messages[lang];
  const { project } = await searchParams;

  return (
    <>
      <EarlyFont href={newsreaderText} />
      <SiteHeader nav={nav} footer={footer} />
      <main>
        <HomeHero hero={hero} />
        <ProjectsSection lang={lang} selected={typeof project === "string" ? project : undefined} />
        <FaqSection lang={lang} />
        <ContactSection lang={lang} />
      </main>
      <SiteFooter lang={lang} here />
      <Opening />
      <Rehearsal />
    </>
  );
}
