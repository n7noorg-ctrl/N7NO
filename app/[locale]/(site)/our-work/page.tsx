import { bundle, listLive } from "@/lib/server/data";
import { dict, pageMetadata } from "@/lib/server/meta";
import { SiteData } from "@/lib/site-store";
import { OurWorkView } from "./view";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/our-work">) {
  const { locale } = await params;
  const t = dict(locale);
  return pageMetadata(locale, "/our-work", t.work.title, t.work.intro);
}

export default async function OurWorkPage() {
  const data = await bundle(await listLive("programs"));
  return (
    <SiteData {...data}>
      <OurWorkView />
    </SiteData>
  );
}
