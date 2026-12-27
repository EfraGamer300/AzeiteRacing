import { db } from "@/db";
import { circuits, drivers, rounds, seasons, sessions, settings, teams } from "@/db/schema";
import { createSeason, seedCircuits, seedUniverse } from "@/lib/seed";
import { REAL_CIRCUITS } from "@/data/circuits";
import { DEFAULT_SETTINGS, type ResultRow } from "@/engine/types";
import { getCurrentUser } from "@/lib/auth";
import { and, asc, eq, inArray, ne } from "drizzle-orm";

export const dynamic = "force-dynamic";

class Fail extends Error {}
const num = (v: unknown, a: number, b: number, d: number) => (Number.isFinite(Number(v)) ? Math.max(a, Math.min(b, Math.round(Number(v)))) : d);
const str = (v: unknown, label: string) => {
  const s = String(v ?? "").trim();
  if (!s) throw new Fail(`Informe ${label}`);
  return s;
};
type Body = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

async function roundHasSessions(roundId: number) {
  return (await db.select({ id: sessions.id }).from(sessions).where(eq(sessions.roundId, roundId))).length > 0;
}

async function renumber(seasonId: number) {
  const list = await db.select().from(rounds).where(eq(rounds.seasonId, seasonId)).orderBy(asc(rounds.position), asc(rounds.id));
  for (const [i, r] of list.entries()) if (r.position !== i + 1) await db.update(rounds).set({ position: i + 1 }).where(eq(rounds.id, r.id));
}

async function checkSeat(teamId: number | null, role: string, selfId: number) {
  if (role !== "titular" || !teamId) return;
  const others = await db.select().from(drivers).where(and(eq(drivers.teamId, teamId), eq(drivers.role, "titular"), ne(drivers.id, selfId)));
  if (others.length >= 2) throw new Fail("Esta equipe já tem dois titulares. Use a substituição ou coloque como reserva.");
}

async function handle(b: Body) {
  switch (b.action) {
    case "team.save": {
      const t = b.team;
      const p = t.perf ?? {};
      const values = {
        name: str(t.name, "o nome"), shortName: str(t.shortName, "a sigla").slice(0, 4).toUpperCase(), logo: String(t.logo ?? ""), nationality: String(t.nationality ?? "BR"),
        color: str(t.color, "a cor"), color2: str(t.color2, "a cor secundária"),
        perf: { power: num(p.power, 40, 99, 80), aero: num(p.aero, 40, 99, 80), chassis: num(p.chassis, 40, 99, 80), reliability: num(p.reliability, 40, 99, 80) },
        pitEfficiency: num(t.pitEfficiency, 40, 99, 80),
      };
      if (t.id) await db.update(teams).set(values).where(eq(teams.id, t.id));
      else await db.insert(teams).values(values);
      return;
    }
    case "team.delete":
      await db.update(drivers).set({ teamId: null, role: "livre" }).where(eq(drivers.teamId, b.id));
      await db.delete(teams).where(eq(teams.id, b.id));
      return;
    case "driver.save": {
      const d = b.driver;
      const a = d.attrs ?? {};
      const keys = ["overall", "quali", "race", "consistency", "wet", "tyre", "experience", "overtaking", "control"] as const;
      const teamId = d.teamId ? Number(d.teamId) : null;
      const role = (teamId ? (d.role === "titular" ? "titular" : "reserva") : "livre") as "titular" | "reserva" | "livre";
      await checkSeat(teamId, role, d.id ?? 0);
      const number = num(d.number, 0, 999, 0);
      const dup = await db.select().from(drivers).where(and(eq(drivers.number, number), ne(drivers.id, d.id ?? 0)));
      if (dup.length) throw new Fail(`O número ${number} já pertence a ${dup[0].name}`);
      const values = {
        name: str(d.name, "o nome"), number, nationality: String(d.nationality ?? "BR"), photo: String(d.photo ?? ""), age: num(d.age, 15, 70, 25), teamId, role,
        attrs: Object.fromEntries(keys.map((k) => [k, num(a[k], 40, 99, 75)])) as Record<(typeof keys)[number], number>,
      };
      if (d.id) await db.update(drivers).set(values).where(eq(drivers.id, d.id));
      else await db.insert(drivers).values(values);
      return;
    }
    case "driver.delete":
      await db.delete(drivers).where(eq(drivers.id, b.id));
      return;
    case "driver.swap": {
      // troca vaga (equipe + função) entre dois pilotos
      const [x] = await db.select().from(drivers).where(eq(drivers.id, b.a));
      const [y] = await db.select().from(drivers).where(eq(drivers.id, b.b));
      if (!x || !y) throw new Fail("Piloto não encontrado");
      await db.transaction(async (tx) => {
        await tx.update(drivers).set({ teamId: y.teamId, role: y.role }).where(eq(drivers.id, x.id));
        await tx.update(drivers).set({ teamId: x.teamId, role: x.role }).where(eq(drivers.id, y.id));
      });
      return;
    }
    case "circuit.save": {
      const c = b.circuit;
      if (!Array.isArray(c.path) || c.path.length < 8) throw new Fail("O traçado precisa de pelo menos 8 pontos");
      const data = {
        key: c.key, name: str(c.name, "o nome"), country: str(c.country, "o país"), flag: String(c.flag || "🏁"), lengthKm: Math.max(1, Math.min(30, Number(c.lengthKm) || 5)),
        corners: num(c.corners, 1, 200, 15), laps: num(c.laps, 1, 200, 50), lapRecordMs: num(c.lapRecordMs, 0, 1_200_000, 0), lapRecordHolder: String(c.lapRecordHolder ?? ""),
        path: (c.path as number[][]).map((p) => [Number(p[0]) || 0, Number(p[1]) || 0]), traits: c.traits, description: String(c.description ?? ""),
      };
      if (c.id) await db.update(circuits).set({ data }).where(eq(circuits.id, c.id));
      else await db.insert(circuits).values({ data });
      return;
    }
    case "circuit.delete": {
      if ((await db.select().from(rounds).where(eq(rounds.circuitId, b.id))).length) throw new Fail("Circuito está em um calendário. Remova a etapa antes.");
      await db.delete(circuits).where(eq(circuits.id, b.id));
      return;
    }
    case "circuit.restore": {
      const have = new Set((await db.select().from(circuits)).map((c) => c.data.key));
      const missing = REAL_CIRCUITS.filter((c) => !have.has(c.key));
      if (missing.length) await db.insert(circuits).values(missing.map((data) => ({ data })));
      return;
    }
    case "season.create": {
      const ids = (b.circuitIds as number[]) ?? [];
      await db.transaction(async (tx) => { await createSeason(tx, str(b.name, "o nome"), num(b.year, 1950, 2200, 2026), ids); });
      return;
    }
    case "season.activate":
      await db.update(seasons).set({ active: false });
      await db.update(seasons).set({ active: true }).where(eq(seasons.id, b.id));
      return;
    case "season.reset":
    case "season.delete": {
      const ids = (await db.select().from(rounds).where(eq(rounds.seasonId, b.id))).map((r) => r.id);
      if (ids.length) await db.delete(sessions).where(inArray(sessions.roundId, ids));
      if (b.action === "season.delete") {
        await db.delete(rounds).where(eq(rounds.seasonId, b.id));
        await db.delete(seasons).where(eq(seasons.id, b.id));
        const [first] = await db.select().from(seasons).orderBy(asc(seasons.id));
        const anyActive = await db.select().from(seasons).where(eq(seasons.active, true));
        if (first && !anyActive.length) await db.update(seasons).set({ active: true }).where(eq(seasons.id, first.id));
      }
      return;
    }
    case "round.add": {
      const [c] = await db.select().from(circuits).where(eq(circuits.id, b.circuitId));
      if (!c) throw new Fail("Circuito não encontrado");
      const list = await db.select().from(rounds).where(eq(rounds.seasonId, b.seasonId)).orderBy(asc(rounds.position));
      const last = list.at(-1);
      const date = new Date(last ? Date.parse(last.date) + 12 * 86400000 : Date.now()).toISOString().slice(0, 10);
      await db.insert(rounds).values({ seasonId: b.seasonId, position: list.length + 1, circuitId: c.id, date, laps: c.data.laps, sprint: false, sprintLaps: Math.max(1, Math.ceil(100 / c.data.lengthKm)), weather: "random" });
      return;
    }
    case "round.update": {
      const [r] = await db.select().from(rounds).where(eq(rounds.id, b.id));
      if (!r) throw new Fail("Etapa não encontrada");
      const sprint = b.sprint ?? r.sprint;
      const circuitId = b.circuitId ?? r.circuitId;
      if ((sprint !== r.sprint || circuitId !== r.circuitId) && (await roundHasSessions(r.id))) throw new Fail("A etapa já começou: reinicie o fim de semana para mudar formato ou circuito.");
      await db.update(rounds).set({ sprint, circuitId, date: b.date || r.date, laps: num(b.laps, 1, 200, r.laps), sprintLaps: num(b.sprintLaps, 1, 100, r.sprintLaps), weather: b.weather ?? r.weather }).where(eq(rounds.id, r.id));
      return;
    }
    case "round.move": {
      const [r] = await db.select().from(rounds).where(eq(rounds.id, b.id));
      const list = await db.select().from(rounds).where(eq(rounds.seasonId, r.seasonId)).orderBy(asc(rounds.position));
      const other = list[list.findIndex((x) => x.id === r.id) + (b.dir < 0 ? -1 : 1)];
      if (!other) return;
      if ((await roundHasSessions(r.id)) || (await roundHasSessions(other.id))) throw new Fail("Etapas já disputadas não podem ser reordenadas.");
      await db.update(rounds).set({ position: other.position }).where(eq(rounds.id, r.id));
      await db.update(rounds).set({ position: r.position }).where(eq(rounds.id, other.id));
      return;
    }
    case "round.delete": {
      const [r] = await db.select().from(rounds).where(eq(rounds.id, b.id));
      await db.delete(sessions).where(eq(sessions.roundId, b.id));
      await db.delete(rounds).where(eq(rounds.id, b.id));
      if (r) await renumber(r.seasonId);
      return;
    }
    case "settings.save":
      await db.update(settings).set({ data: { ...DEFAULT_SETTINGS, ...b.data } }).where(eq(settings.id, 1));
      return;
    case "session.reset":
      await db.delete(sessions).where(and(eq(sessions.roundId, b.roundId), eq(sessions.type, b.type)));
      return;
    case "session.weekendReset":
      await db.delete(sessions).where(eq(sessions.roundId, b.roundId));
      return;
    case "session.penalty": {
      const [s] = await db.select().from(sessions).where(eq(sessions.id, b.id));
      if (!s?.results) throw new Fail("Resultado não encontrado");
      const rows: ResultRow[] = s.results.map((r) => ({ ...r }));
      const row = rows.find((r) => r.driverId === b.driverId);
      if (!row) throw new Fail("Piloto não está no resultado");
      if (b.dsq) { row.status = "DSQ"; row.reason = "Desclassificado"; row.time = null; }
      else if (row.time != null) { const s2 = num(b.seconds, 0, 600, 5); row.penalty += s2; row.time += s2; }
      else throw new Fail("Só é possível punir em tempo quem terminou a corrida");
      const rank = (r: ResultRow) => (r.status === "FIN" ? 0 : r.status === "DNF" ? 1 : 2);
      rows.sort((a, c) => rank(a) - rank(c) || (rank(a) === 0 ? c.laps - a.laps || a.time! - c.time! : a.pos - c.pos));
      const win = rows[0];
      rows.forEach((r, i) => {
        r.pos = i + 1;
        r.gap = r.status !== "FIN" ? r.status : i === 0 ? "" : win.laps > r.laps ? `+${win.laps - r.laps} volta(s)` : `+${(r.time! - win.time!).toFixed(3)}`;
      });
      await db.update(sessions).set({ results: rows }).where(eq(sessions.id, s.id));
      return;
    }
    case "universe.clear":
      await db.delete(drivers);
      await db.delete(teams);
      return;
    case "universe.restore":
      await db.transaction(async (tx) => {
        await tx.delete(drivers); await tx.delete(teams); await seedUniverse(tx);
        if (!(await tx.select().from(circuits)).length) await seedCircuits(tx);
      });
      return;
    default:
      throw new Fail("Ação desconhecida");
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Faça login para continuar." }, { status: 401 });
    await handle(await req.json());
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof Fail) return Response.json({ error: e.message }, { status: 400 });
    console.error(e);
    return Response.json({ error: "Erro interno ao salvar" }, { status: 500 });
  }
}
