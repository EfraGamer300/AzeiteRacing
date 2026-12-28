import { redirect } from "next/navigation";
import LeagueLobby from "@/components/LeagueLobby";
import { getCurrentUser } from "@/lib/auth";
import { listUserLeagues } from "@/lib/leagues";
import type { LeagueSummary } from "@/lib/leagueTypes";

export const dynamic = "force-dynamic";

export default async function LeaguePage() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) redirect("/login");

  let leagues: LeagueSummary[] = [];
  try {
    leagues = await listUserLeagues(user.id);
  } catch (err) {
    console.error("league page load error", err);
  }

  return <LeagueLobby userName={user.name} isAdmin={user.role === "admin"} initialLeagues={leagues} />;
}
