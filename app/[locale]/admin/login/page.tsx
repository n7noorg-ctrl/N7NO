import { redirect } from "next/navigation";
import { adminUrl } from "@/lib/server/admin-url";
import { mailConfigured } from "@/lib/server/mail";
import { currentUser } from "@/lib/server/session";
import { LoginView } from "./view";

export default async function LoginPage({ params }: PageProps<"/[locale]/admin/login">) {
  const { locale } = await params;
  if (await currentUser()) redirect(adminUrl(locale, "/dashboard"));
  // In development the reset link is printed to the server console instead of emailed.
  return <LoginView mailReady={mailConfigured() || process.env.NODE_ENV !== "production"} />;
}
