import { redirect } from "next/navigation";
import SingleplayerSaves from "@/components/SingleplayerSaves";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SingleplayerSavesPage() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) redirect("/login");
  return <SingleplayerSaves userName={user.name} isAdmin={user.role === "admin"} />;
}
