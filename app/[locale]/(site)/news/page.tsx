import { bundle, listLive } from "@/lib/server/data";
import { dict, pageMetadata } from "@/lib/server/meta";
import { SiteData } from "@/lib/site-store";
import { NewsView } from "./view";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/news">) {
  const { locale } = await params;
  const t = dict(locale);
  return pageMetadata(locale, "/news", t.news.title, t.news.intro);
}

export default async function NewsPage() {
  const data = await bundle(await listLive("news"));
  return (
    <SiteData {...data}>
      <NewsView />
    </SiteData>
  );
}
