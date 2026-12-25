import type { Metadata, Viewport } from "next";
import { Readex_Pro, Reem_Kufi } from "next/font/google";
import { notFound } from "next/navigation";
import { LocaleProvider } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import "../globals.css";

const body = Readex_Pro({ variable: "--ff-body", subsets: ["arabic", "latin"], display: "swap" });
const display = Reem_Kufi({ variable: "--ff-display", subsets: ["arabic", "latin"], display: "swap" });

const locales: Locale[] = ["ar", "en"];

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const ar = locale === "ar";
  return {
    title: {
      default: ar ? "نحن | للتحول الديمقراطي والتنمية المستدامة" : "Nahnu | Democratic Transition and Sustainable Development",
      template: ar ? "%s | نحن" : "%s | Nahnu",
    },
    description: ar
      ? "مؤسسة مجتمع مدني تعمل من أجل مشاركة مدنية واعية وتنمية مستدامة في ليبيا."
      : "A civil society foundation working for informed civic participation and sustainable development in Libya.",
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    alternates: { canonical: `/${locale}`, languages: { ar: "/ar", en: "/en" } },
    openGraph: { siteName: ar ? "نحن" : "Nahnu", locale: ar ? "ar_LY" : "en_GB", type: "website" },
    // Search engines are kept out until Nahnu's domain is live (SITE_INDEXABLE=true).
    robots: process.env.SITE_INDEXABLE === "true" ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: "#0a4a9a", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  const current = locale as Locale;

  return (
    <html lang={current} dir={current === "ar" ? "rtl" : "ltr"} className={`${body.variable} ${display.variable} antialiased`}>
      <body className="min-h-screen">
        <LocaleProvider locale={current}>
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
