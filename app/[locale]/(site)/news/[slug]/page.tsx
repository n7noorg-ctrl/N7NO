import { notFound } from "next/navigation";
import { bundle, getLive, listLive } from "@/lib/server/data";
import { itemMetadata } from "@/lib/server/meta";
import { SiteData } from "@/lib/site-store";
import { ArticleView } from "./view";

export const revalidate = 60;
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { locale, slug } = await params;
  return itemMetadata(await getLive("news", slug), locale, `/news/${slug}`);
}

export default async function ArticlePage({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { slug } = await params;
  const item = await getLive("news", slug);
  if (!item) notFound();
  // The article plus the latest few for "more news".
  const latest = await listLive("news", 4);
  const data = await bundle([item, ...latest.filter((n) => n.id !== item.id)]);
  return (
    <SiteData {...data}>
      <ArticleView />
    </SiteData>
  );
}
