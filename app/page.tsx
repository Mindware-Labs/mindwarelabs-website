import { HomeHero } from "@/components/home/Hero";
import { Opening } from "@/components/home/Opening";
import { SiteHeader } from "@/components/home/SiteHeader";
import { requestLang } from "@/lib/request-lang";
import { messages } from "@/lib/translations";

export default async function Home() {
  const { nav, hero } = messages[await requestLang()];

  return (
    <>
      <SiteHeader nav={nav} />
      <main>
        <HomeHero hero={hero} />
      </main>
      <Opening />
    </>
  );
}
