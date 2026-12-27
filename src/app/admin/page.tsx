import { redirect } from "next/navigation";
import AdminDashboard from "@/components/AdminDashboard";
import { getCurrentUser } from "@/lib/auth";
import { listAdminUsers } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/hub");

  const users = await listAdminUsers();
  return (
    <AdminDashboard
      currentUserId={user.id}
      currentUserName={user.name}
      currentUserEmail={user.email}
      initialUsers={users}
    />
  );
}
