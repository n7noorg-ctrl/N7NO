import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/Shell";
import { AdminStoreProvider } from "@/lib/admin-store";
import { adminUrl } from "@/lib/server/admin-url";
import { loadAdminData } from "@/lib/server/data";
import { currentUser } from "@/lib/server/session";

export default async function PanelLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const { locale } = await params;
  const user = await currentUser();
  if (!user) redirect(adminUrl(locale, "/login"));
  const db = await loadAdminData();
  return (
    <AdminStoreProvider db={db} user={{ id: user.id, name: user.name, email: user.email }}>
      <AdminShell>{children}</AdminShell>
    </AdminStoreProvider>
  );
}
