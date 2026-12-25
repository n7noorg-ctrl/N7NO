import { bundle, listLive } from "@/lib/server/data";
import { dict, pageMetadata } from "@/lib/server/meta";
import { SiteData } from "@/lib/site-store";
import { PublicationsView } from "./view";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/publications">) {
  const { locale } = await params;
  const t = dict(locale);
  return pageMetadata(locale, "/publications", t.pubs.title, t.pubs.intro);
}

export default async function PublicationsPage() {
  const data = await bundle(await listLive("publications"));
  return (
    <SiteData {...data}>
      <PublicationsView />
    </SiteData>
  );
}
