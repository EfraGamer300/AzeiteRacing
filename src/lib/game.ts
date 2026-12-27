import type { Attrs, CarPerf, CircuitData, Entrant, ResultRow, SessionStats, SessionType, SimSettings } from "@/engine/types";

export interface Team { id: number; name: string; shortName: string; logo: string; nationality: string; color: string; color2: string; perf: CarPerf; pitEfficiency: number }
export interface Driver { id: number; name: string; number: number; nationality: string; photo: string; age: number; teamId: number | null; role: "titular" | "reserva" | "livre"; attrs: Attrs }
export type Circuit = CircuitData & { id: number };
export interface Season { id: number; name: string; year: number; active: boolean }
export interface Round { id: number; seasonId: number; position: number; circuitId: number; date: string; laps: number; sprint: boolean; sprintLaps: number; weather: string }
export interface SessionRow { id: number; roundId: number; type: SessionType; status: "live" | "done"; results: ResultRow[] | null; stats: SessionStats | null }
export interface GameData { teams: Team[]; drivers: Driver[]; circuits: Circuit[]; seasons: Season[]; rounds: Round[]; sessions: SessionRow[]; settings: SimSettings }

export const SESSION_LABEL: Record<SessionType, string> = {
  FP1: "Treino Livre 1", FP2: "Treino Livre 2", FP3: "Treino Livre 3", SQ: "Classificação Sprint", SPRINT: "Corrida Sprint", Q: "Classificação", RACE: "Corrida",
};
export const weekend = (sprint: boolean): SessionType[] => (sprint ? ["FP1", "SQ", "SPRINT", "Q", "RACE"] : ["FP1", "FP2", "FP3", "Q", "RACE"]);
export const isRace = (t: SessionType) => t === "RACE" || t === "SPRINT";

export const seasonRounds = (d: GameData, seasonId: number) => d.rounds.filter((r) => r.seasonId === seasonId).sort((a, b) => a.position - b.position);
export const activeSeason = (d: GameData) => d.seasons.find((s) => s.active) ?? d.seasons[0] ?? null;
export const findSession = (d: GameData, roundId: number, type: SessionType) => d.sessions.find((s) => s.roundId === roundId && s.type === type);
export const roundDone = (d: GameData, r: Round) => findSession(d, r.id, "RACE")?.status === "done";
export const nextSessionOf = (d: GameData, r: Round) => weekend(r.sprint).find((t) => findSession(d, r.id, t)?.status !== "done") ?? null;
export function nextEvent(d: GameData) {
  const season = activeSeason(d);
  if (!season) return null;
  const rounds = seasonRounds(d, season.id);
  const round = rounds.find((r) => !roundDone(d, r));
  if (!round) return null;
  return { season, round, type: nextSessionOf(d, round)!, circuit: d.circuits.find((c) => c.id === round.circuitId)!, index: rounds.indexOf(round) + 1, total: rounds.length };
}

export function entrants(d: GameData): Entrant[] {
  const list = d.drivers
    .filter((x) => x.role === "titular" && d.teams.some((t) => t.id === x.teamId))
    .map((x) => {
      const t = d.teams.find((t) => t.id === x.teamId)!;
      return { id: x.id, name: x.name, code: (x.name.trim().split(/\s+/).pop() ?? x.name).slice(0, 3).toUpperCase(), number: x.number, photo: x.photo, teamId: t.id, teamName: t.name, color: t.color, color2: t.color2, attrs: x.attrs, perf: t.perf, pitEfficiency: t.pitEfficiency };
    })
    .sort((a, b) => a.teamId - b.teamId || a.number - b.number);
  return d.settings.maxCars > 0 ? list.slice(0, d.settings.maxCars) : list;
}

/** Acerto do carro obtido nos treinos livres da etapa (0..1). */
export function setupFromPractice(d: GameData, roundId: number): Record<number, number> {
  const out: Record<number, number> = {};
  for (const s of d.sessions) if (s.roundId === roundId && s.type.startsWith("FP") && s.results) for (const r of s.results) out[r.driverId] = Math.min(1, (out[r.driverId] ?? 0) + r.laps / 55);
  return out;
}

export function pointsFor(settings: SimSettings, type: SessionType, row: ResultRow, fastestId?: number) {
  if (row.status !== "FIN" || !isRace(type)) return 0;
  const table = type === "SPRINT" ? settings.pointsSprint : settings.pointsRace;
  let p = table[row.pos - 1] ?? 0;
  if (type === "RACE" && fastestId === row.driverId && row.pos <= 10) p += settings.fastestLapPoint;
  return p;
}

export interface Standing {
  id: number; name: string; teamName: string; color: string; points: number; wins: number; podiums: number; poles: number; fastest: number; dnfs: number; races: number;
  finishes: number[]; byRound: Record<number, { points: number; race: string; sprint: string }>;
}

export function standings(d: GameData, seasonId: number | "all") {
  const rounds = seasonId === "all" ? d.rounds : seasonRounds(d, seasonId);
  const ids = new Set(rounds.map((r) => r.id));
  const drivers = new Map<number, Standing>(), teams = new Map<number, Standing>();
  const blank = (id: number, name: string, teamName: string, color: string): Standing => ({ id, name, teamName, color, points: 0, wins: 0, podiums: 0, poles: 0, fastest: 0, dnfs: 0, races: 0, finishes: [], byRound: {} });
  if (seasonId !== "all") {
    for (const e of entrants(d)) {
      drivers.set(e.id, blank(e.id, e.name, e.teamName, e.color));
      if (!teams.has(e.teamId)) teams.set(e.teamId, blank(e.teamId, e.teamName, e.teamName, e.color));
    }
  }
  const sessions = d.sessions.filter((s) => ids.has(s.roundId) && s.status === "done" && s.results).sort((a, b) => a.id - b.id);
  for (const s of sessions) {
    for (const row of s.results!) {
      if (s.type !== "Q" && !isRace(s.type)) continue;
      if (!drivers.has(row.driverId)) drivers.set(row.driverId, blank(row.driverId, row.driverName, row.teamName, row.color));
      if (!teams.has(row.teamId)) teams.set(row.teamId, blank(row.teamId, row.teamName, row.teamName, row.color));
      const dv = drivers.get(row.driverId)!, tm = teams.get(row.teamId)!;
      dv.teamName = row.teamName; dv.color = row.color;
      for (const x of [dv, tm]) {
        const cell = (x.byRound[s.roundId] ??= { points: 0, race: "", sprint: "" });
        if (s.type === "Q") { if (row.pos === 1) x.poles++; continue; }
        const pts = pointsFor(d.settings, s.type, row, s.stats?.fastestLap?.driverId);
        x.points += pts; cell.points += pts;
        const tag = row.status === "FIN" ? `${row.pos}º` : row.status;
        const key = s.type === "SPRINT" ? "sprint" : "race";
        cell[key] = cell[key] ? `${cell[key]} / ${tag}` : tag;
        if (s.type !== "RACE") continue;
        x.races++;
        if (row.status === "FIN") { x.finishes[row.pos - 1] = (x.finishes[row.pos - 1] ?? 0) + 1; if (row.pos === 1) x.wins++; if (row.pos <= 3) x.podiums++; }
        else x.dnfs++;
        if (s.stats?.fastestLap?.driverId === row.driverId) x.fastest++;
      }
    }
  }
  const sort = (a: Standing, b: Standing) => {
    if (b.points !== a.points) return b.points - a.points;
    for (let i = 0; i < 40; i++) if ((b.finishes[i] ?? 0) !== (a.finishes[i] ?? 0)) return (b.finishes[i] ?? 0) - (a.finishes[i] ?? 0);
    return a.name.localeCompare(b.name);
  };
  return { drivers: [...drivers.values()].sort(sort), teams: [...teams.values()].sort(sort) };
}

export const NATIONS: Record<string, string> = {
  BR: "🇧🇷 Brasil", PT: "🇵🇹 Portugal", GB: "🇬🇧 Reino Unido", DE: "🇩🇪 Alemanha", IT: "🇮🇹 Itália", FR: "🇫🇷 França", ES: "🇪🇸 Espanha", NL: "🇳🇱 Países Baixos",
  US: "🇺🇸 Estados Unidos", JP: "🇯🇵 Japão", AU: "🇦🇺 Austrália", AR: "🇦🇷 Argentina", MX: "🇲🇽 México", CA: "🇨🇦 Canadá", FI: "🇫🇮 Finlândia", DK: "🇩🇰 Dinamarca",
  MC: "🇲🇨 Mônaco", AT: "🇦🇹 Áustria", CH: "🇨🇭 Suíça", BE: "🇧🇪 Bélgica", CN: "🇨🇳 China", TH: "🇹🇭 Tailândia", NZ: "🇳🇿 Nova Zelândia", PL: "🇵🇱 Polônia", SE: "🇸🇪 Suécia", IN: "🇮🇳 Índia", ZA: "🇿🇦 África do Sul", CO: "🇨🇴 Colômbia",
};
export const flagOf = (code: string) => NATIONS[code]?.split(" ")[0] ?? "🏳️";
