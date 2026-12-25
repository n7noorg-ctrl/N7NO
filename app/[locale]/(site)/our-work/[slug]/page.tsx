import { notFound } from "next/navigation";
import { bundle, getLive, listLive } from "@/lib/server/data";
import { itemMetadata } from "@/lib/server/meta";
import { SiteData } from "@/lib/site-store";
import { ProgramView } from "./view";

export const revalidate = 60;
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }: PageProps<"/[locale]/our-work/[slug]">) {
  const { locale, slug } = await params;
  return itemMetadata(await getLive("programs", slug), locale, `/our-work/${slug}`);
}

export default async function ProgramPage({ params }: PageProps<"/[locale]/our-work/[slug]">) {
  const { slug } = await params;
  const item = await getLive("programs", slug);
  if (!item) notFound();
  const data = await bundle(await listLive("programs"));
  return (
    <SiteData {...data}>
      <ProgramView />
    </SiteData>
  );
}
