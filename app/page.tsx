import { ContactSection } from "@/components/home/contact/ContactSection";
import { FaqSection } from "@/components/home/faq/FaqSection";
import { SiteFooter } from "@/components/home/footer/SiteFooter";
import { HomeHero } from "@/components/home/Hero";
import { Opening } from "@/components/home/Opening";
import { Invite } from "@/components/home/invite/Invite";
import { SiteHeader } from "@/components/home/SiteHeader";
import { Matter } from "@/components/matter/Matter";
import { Motion } from "@/components/motion/Motion";
import { ProjectsSection } from "@/components/home/projects/wall/ProjectsSection";
import { Process } from "@/components/sections/Process";
import { Services } from "@/components/sections/Services";
import { Studio } from "@/components/sections/Studio";
import { demos } from "@/lib/demos";
import { langQuery, requestLang } from "@/lib/request-lang";
import { messages } from "@/lib/translations";

export default async function Home({ searchParams }: PageProps<"/">) {
  const lang = await requestLang();
  const query = await langQuery();
  const { project } = await searchParams;
  const { hero, invite, services, process, studio } = messages[lang];

  return (
    <>
      <Matter />
      <SiteHeader messages={messages[lang]} query={query} />
      <main id="content" tabIndex={-1}>
        <HomeHero hero={hero} />
        <Services services={services} demos={demos[lang]} />
        <Invite {...invite.services} ground="amethyst" />
        <Process process={process} />
        <ProjectsSection lang={lang} selected={typeof project === "string" ? project : undefined} />
        <Invite {...invite.projects} />
        <Studio studio={studio} lang={lang} />
        <FaqSection lang={lang} />
        <ContactSection lang={lang} />
      </main>
      <SiteFooter lang={lang} here />
      <Opening />
      <Motion />
    </>
  );
}
