import { notFound } from "next/navigation";
import { bundle, getLive } from "@/lib/server/data";
import { dict, pageMetadata } from "@/lib/server/meta";
import { SiteData } from "@/lib/site-store";
import { pick } from "@/lib/utils";
import { RegisterView } from "./view";

// The form shows whether seats are left, so it is always rendered fresh.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/events/[slug]/register">) {
  const { locale, slug } = await params;
  const item = await getLive("events", slug);
  if (!item) return {};
  const title = `${dict(locale).reg.title} · ${pick(item.title, locale === "en" ? "en" : "ar")}`;
  return pageMetadata(locale, `/events/${slug}/register`, title);
}

export default async function RegisterPage({ params }: PageProps<"/[locale]/events/[slug]/register">) {
  const { slug } = await params;
  const item = await getLive("events", slug);
  if (!item) notFound();
  const data = await bundle([item]);
  return (
    <SiteData {...data}>
      <RegisterView />
    </SiteData>
  );
}
