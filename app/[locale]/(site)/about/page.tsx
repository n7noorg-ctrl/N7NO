import { dict, pageMetadata } from "@/lib/server/meta";
import { AboutView } from "./view";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  return pageMetadata(locale, "/about", dict(locale).about.title);
}

export default function AboutPage() {
  return <AboutView />;
}
