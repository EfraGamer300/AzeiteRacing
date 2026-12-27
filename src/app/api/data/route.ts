import { db } from "@/db";
import { circuits, drivers, rounds, seasons, sessions, settings, teams } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { DEFAULT_SETTINGS } from "@/engine/types";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const [t, d, c, s, r, se, st] = await Promise.all([
    db.select().from(teams).orderBy(asc(teams.id)),
    db.select().from(drivers).orderBy(asc(drivers.id)),
    db.select().from(circuits).orderBy(asc(circuits.id)),
    db.select().from(seasons).orderBy(asc(seasons.id)),
    db.select().from(rounds).orderBy(asc(rounds.position)),
    db.select({ id: sessions.id, roundId: sessions.roundId, type: sessions.type, status: sessions.status, results: sessions.results, stats: sessions.stats }).from(sessions).orderBy(asc(sessions.id)),
    db.select().from(settings),
  ]);
  return Response.json({
    teams: t, drivers: d, circuits: c.map((x) => ({ ...x.data, id: x.id })), seasons: s, rounds: r, sessions: se,
    settings: { ...DEFAULT_SETTINGS, ...st[0]?.data },
  });
}
