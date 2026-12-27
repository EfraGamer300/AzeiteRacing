import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <Shell user={{ name: user.name, email: user.email }}>{children}</Shell>;
}
