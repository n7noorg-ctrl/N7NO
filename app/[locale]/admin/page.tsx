import { redirect } from "next/navigation";
import { adminUrl } from "@/lib/server/admin-url";
import { currentUser } from "@/lib/server/session";

export default async function AdminIndex({ params }: PageProps<"/[locale]/admin">) {
  const { locale } = await params;
  redirect(adminUrl(locale, (await currentUser()) ? "/dashboard" : "/login"));
}
