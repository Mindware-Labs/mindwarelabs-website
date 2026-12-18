import { Hero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/home/SiteHeader";

export default function Home() {
  return (
    <div className="dark home-hero relative isolate flex min-h-svh flex-col bg-background text-foreground lg:h-svh lg:min-h-160">
      <SiteHeader />
      <main className="relative z-10 flex flex-1 flex-col lg:min-h-0">
        <Hero />
      </main>
    </div>
  );
}
