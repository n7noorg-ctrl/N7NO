import { bundle, listLive } from "@/lib/server/data";
import { dict, pageMetadata } from "@/lib/server/meta";
import { SiteData } from "@/lib/site-store";
import { EventsView } from "./view";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/events">) {
  const { locale } = await params;
  const t = dict(locale);
  return pageMetadata(locale, "/events", t.events.title, t.events.intro);
}

export default async function EventsPage() {
  const data = await bundle(await listLive("events"));
  return (
    <SiteData {...data}>
      <EventsView />
    </SiteData>
  );
}
