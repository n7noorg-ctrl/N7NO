import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { getSettings, livePagesLite, renderTime } from "@/lib/server/data";
import { SiteProvider } from "@/lib/site-store";

// Public pages are rebuilt at most once a minute, and straight away after a change in the admin panel.
export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, pages, now] = await Promise.all([getSettings(), livePagesLite(), renderTime()]);
  return (
    <SiteProvider settings={settings} pages={pages} now={now}>
      <Header />
      <main>{children}</main>
      <Footer />
    </SiteProvider>
  );
}
