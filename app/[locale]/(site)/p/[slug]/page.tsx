import { notFound } from "next/navigation";
import { bundle, getLive } from "@/lib/server/data";
import { itemMetadata } from "@/lib/server/meta";
import { SiteData } from "@/lib/site-store";
import { ExtraPageView } from "./view";

export const revalidate = 60;
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }: PageProps<"/[locale]/p/[slug]">) {
  const { locale, slug } = await params;
  return itemMetadata(await getLive("pages", slug), locale, `/p/${slug}`);
}

export default async function ExtraPage({ params }: PageProps<"/[locale]/p/[slug]">) {
  const { slug } = await params;
  const item = await getLive("pages", slug);
  if (!item) notFound();
  const data = await bundle([item]);
  return (
    <SiteData {...data}>
      <ExtraPageView />
    </SiteData>
  );
}
