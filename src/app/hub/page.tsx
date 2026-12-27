import { redirect } from "next/navigation";
import HubMenu from "@/components/HubMenu";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HubPage() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) redirect("/login");
  return <HubMenu user={{ name: user.name, email: user.email, role: user.role }} />;
}
