import type { Metadata } from "next";
import { notFound } from "next/navigation";
import newsreaderText from "@/app/fonts/newsreader-latin-italic-text.woff2?url";
import { EarlyFont } from "@/components/EarlyFont";
import { Article } from "@/components/home/projects/article/Article";
import { projectShots } from "@/components/home/projects/shots";
import { socialLocale } from "@/lib/metadata";
import { projectRoutes, projectsMessages } from "@/lib/projects";
import { requestLang } from "@/lib/request-lang";
import { SITE_NAME, SOCIAL_URL } from "@/lib/site";

type Props = PageProps<"/proyectos/[slug]">;

async function getProject({ params }: Props) {
  const { slug } = await params;
  const lang = await requestLang();
  const index = projectRoutes.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  return { index, lang };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { index, lang } = await getProject(props);
  const { key, slug } = projectRoutes[index];
  const { title, summary: description, alt } = projectsMessages[lang].items[key];
  const url = `/proyectos/${slug}`;
  const { src, width, height } = projectShots[key].web.webp;
  const images = [{ url: new URL(src, SOCIAL_URL), width, height, alt }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: SITE_NAME, title, description, ...socialLocale(lang), images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ProjectPage(props: Props) {
  const project = await getProject(props);
  return (
    <>
      <EarlyFont href={newsreaderText} />
      <Article {...project} />
    </>
  );
}
