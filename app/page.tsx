import { HomeHero } from "@/components/home/Hero";
import { Opening } from "@/components/home/Opening";
import { ProjectsSection } from "@/components/home/projects/ProjectsSection";
import { SiteHeader } from "@/components/home/SiteHeader";
import { requestLang } from "@/lib/request-lang";
import { messages } from "@/lib/translations";

export default async function Home() {
  const { nav, hero, projects } = messages[await requestLang()];

  return (
    <>
      <SiteHeader nav={nav} />
      <main>
        <HomeHero hero={hero} />
        <ProjectsSection projects={projects} />
      </main>
      <Opening />
    </>
  );
}
