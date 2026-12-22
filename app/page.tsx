import { HomeHero } from "@/components/home/Hero";
import { Opening } from "@/components/home/Opening";
import { SiteHeader } from "@/components/home/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Matter } from "@/components/matter/Matter";
import { Motion } from "@/components/motion/Motion";
import { ProjectsSection } from "@/components/projects/ProjectsSection";
import { Contact } from "@/components/sections/Contact";
import { Faq } from "@/components/sections/Faq";
import { Process } from "@/components/sections/Process";
import { Services } from "@/components/sections/Services";
import { Studio } from "@/components/sections/Studio";
import { demos } from "@/lib/demos";
import { langQuery, requestLang } from "@/lib/request-lang";
import { messages } from "@/lib/translations";

export default async function Home() {
  const lang = await requestLang();
  const query = await langQuery();
  const { nav, theme, hero, services, process, projects, studio, faq, contact, footer } = messages[lang];

  return (
    <>
      <Matter />
      <SiteHeader nav={nav} theme={theme} query={query} />
      <main>
        <HomeHero hero={hero} />
        <Services services={services} demos={demos[lang]} lang={lang} />
        <Process process={process} />
        <ProjectsSection projects={projects} query={query} />
        <Studio studio={studio} lang={lang} />
        <Faq faq={faq} />
        <Contact contact={contact} query={query} />
      </main>
      <SiteFooter footer={footer} nav={nav} query={query} />
      <Opening />
      <Motion />
    </>
  );
}
