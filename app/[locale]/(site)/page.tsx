import { bundle, listLive, liveEvents } from "@/lib/server/data";
import { SiteData } from "@/lib/site-store";
import { HomeView } from "./home-view";

export const revalidate = 60;

export default async function HomePage() {
  const [programs, news, pubs, { upcoming }] = await Promise.all([
    listLive("programs", 4, true),
    listLive("news", 3, true),
    listLive("publications", 2, true),
    liveEvents(),
  ]);
  const data = await bundle([...programs, ...news, ...pubs, ...upcoming.slice(0, 6)]);
  return (
    <SiteData {...data}>
      <HomeView />
    </SiteData>
  );
}
