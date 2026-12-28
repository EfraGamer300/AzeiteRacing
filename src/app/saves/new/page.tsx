import type { Metadata } from "next";
import { redirect } from "next/navigation";
import NewSave from "@/components/NewSave";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Novo save — AzeiteRacing",
  description: "Escolha o papel da sua nova carreira no AzeiteRacing.",
};

export default async function NewSavePage() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) redirect("/login");
  return <NewSave userName={user.name} isAdmin={user.role === "admin"} />;
}
