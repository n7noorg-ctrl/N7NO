import type { Metadata } from "next";
import { LocaleProvider } from "@/lib/i18n";
import { adminPath } from "@/lib/server/admin-path";
import { asLocale } from "@/lib/server/meta";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Inside the admin panel, links to "/admin/…" point at the private admin address. */
export default async function AdminLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const { locale } = await params;
  return (
    <LocaleProvider locale={asLocale(locale)} adminPath={adminPath()}>
      {children}
    </LocaleProvider>
  );
}
