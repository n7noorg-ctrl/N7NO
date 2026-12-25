import { dict, pageMetadata } from "@/lib/server/meta";
import { ContactView } from "./view";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  const t = dict(locale);
  return pageMetadata(locale, "/contact", t.contact.title, t.contact.intro);
}

export default function ContactPage() {
  return <ContactView />;
}
