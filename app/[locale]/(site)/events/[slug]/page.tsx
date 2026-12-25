import { notFound } from "next/navigation";
import { bundle, getLive } from "@/lib/server/data";
import { itemMetadata } from "@/lib/server/meta";
import { SiteData } from "@/lib/site-store";
import { EventView } from "./view";

export const revalidate = 60;
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }: PageProps<"/[locale]/events/[slug]">) {
  const { locale, slug } = await params;
  return itemMetadata(await getLive("events", slug), locale, `/events/${slug}`);
}

export default async function EventPage({ params }: PageProps<"/[locale]/events/[slug]">) {
  const { slug } = await params;
  const item = await getLive("events", slug);
  if (!item) notFound();
  const data = await bundle([item]);
  return (
    <SiteData {...data}>
      <EventView />
    </SiteData>
  );
}
