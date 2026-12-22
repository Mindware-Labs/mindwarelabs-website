import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/home/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ProjectDetail } from "@/components/projects/ProjectDetail";
import { isProjectSlug } from "@/lib/projects";
import { langQuery, requestLang } from "@/lib/request-lang";
import { messages } from "@/lib/translations";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  const { slug } = await params;
  if (!isProjectSlug(slug)) return {};
  const { title, summary: description } = messages[await requestLang()].projects.items[slug];
  const { openGraph } = await parent;
  const images = [{ url: `/media/projects/${slug}.jpg`, width: 1920, height: 1440, alt: title }];
  const url = `/projects/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title, description, locale: openGraph?.locale, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  if (!isProjectSlug(slug)) notFound();
  const { nav, theme, projects, footer } = messages[await requestLang()];
  const query = await langQuery();

  return (
    <>
      <SiteHeader nav={nav} theme={theme} query={query} />
      <main>
        <ProjectDetail slug={slug} projects={projects} query={query} />
      </main>
      <SiteFooter footer={footer} nav={nav} query={query} />
    </>
  );
}
