import { HomeHero } from "@/components/home/Hero";
import { Opening } from "@/components/home/Opening";
import { SiteHeader } from "@/components/home/SiteHeader";
import { ProjectsSection } from "@/components/projects/ProjectsSection";
import { langQuery, requestLang } from "@/lib/request-lang";
import { messages } from "@/lib/translations";

export default async function Home() {
  const { nav, hero, projects } = messages[await requestLang()];

  return (
    <>
      <SiteHeader nav={nav} />
      <main>
        <HomeHero hero={hero} />
        <ProjectsSection projects={projects} query={await langQuery()} />
      </main>
      <Opening />
    </>
  );
}
