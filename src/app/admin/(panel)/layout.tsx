import { count, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/sidebar";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [{ value: newRequests }] = await db.select({ value: count() }).from(schema.contactRequests).where(eq(schema.contactRequests.status, "NEW"));
  return (
    <>
      <AdminSidebar user={user} newRequests={newRequests} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">{children}</main>
      </div>
    </>
  );
}
