import { db } from "@/db";
import { rounds, sessions } from "@/db/schema";
import { weekend } from "@/lib/game";
import { getCurrentUser } from "@/lib/auth";
import type { SessionType } from "@/engine/types";
import { and, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const [row] = await db.select().from(sessions).where(and(eq(sessions.roundId, Number(q.get("roundId"))), eq(sessions.type, String(q.get("type")))));
  return Response.json(row ?? null);
}

// Salvamento automático de sessões ao vivo e gravação de resultados.
export async function PUT(req: Request) {
  const user = await getCurrentUser().catch(() => null);
  if (!user) return Response.json({ error: "Faça login para continuar." }, { status: 401 });
  const b = await req.json();
  const roundId = Number(b.roundId), type = b.type as SessionType;
  const [round] = await db.select().from(rounds).where(eq(rounds.id, roundId));
  if (!round) return Response.json({ error: "Etapa não encontrada" }, { status: 404 });
  const order = weekend(round.sprint);
  const idx = order.indexOf(type);
  if (idx < 0) return Response.json({ error: "Sessão não faz parte deste formato" }, { status: 400 });
  const existing = await db.select({ type: sessions.type, status: sessions.status }).from(sessions).where(eq(sessions.roundId, roundId));
  const done = (t: string) => existing.some((e) => e.type === t && e.status === "done");
  if (!order.slice(0, idx).every(done)) return Response.json({ error: "Conclua as sessões anteriores primeiro" }, { status: 409 });
  if (done(type)) return Response.json({ error: "Sessão já concluída" }, { status: 409 });
  const prior = await db.select().from(rounds).where(eq(rounds.seasonId, round.seasonId));
  for (const r of prior.filter((r) => r.position < round.position)) {
    const [race] = await db.select({ status: sessions.status }).from(sessions).where(and(eq(sessions.roundId, r.id), eq(sessions.type, "RACE")));
    if (race?.status !== "done") return Response.json({ error: "Há etapas anteriores pendentes no calendário" }, { status: 409 });
  }
  const values = { status: b.status === "done" ? ("done" as const) : ("live" as const), state: b.status === "done" ? null : b.state, results: b.results ?? null, events: b.events ?? null, stats: b.stats ?? null, updatedAt: new Date() };
  await db.insert(sessions).values({ roundId, type, ...values }).onConflictDoUpdate({ target: [sessions.roundId, sessions.type], set: values, setWhere: eq(sessions.status, "live") });
  return Response.json({ ok: true });
}
