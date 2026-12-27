import { db } from "@/db";
import { circuits, drivers, rounds, seasons, sessions, settings, teams } from "@/db/schema";
import { REAL_CIRCUITS } from "@/data/circuits";
import { DEFAULT_SETTINGS } from "@/engine/types";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

// Universo inicial fictício: tudo pode ser editado ou apagado pelo usuário.
const TEAMS: [string, string, string, string, string, number, number, number, number, number][] = [
  ["Aurora Racing", "AUR", "IT", "#e10600", "#ffffff", 91, 90, 89, 86, 90],
  ["Meridian GP", "MER", "GB", "#00d2be", "#111111", 89, 91, 90, 88, 88],
  ["Volt Motorsport", "VLT", "AT", "#2541b2", "#ffd100", 92, 89, 87, 84, 93],
  ["Papaya Works", "PPW", "NZ", "#ff8000", "#0a0a0a", 88, 92, 89, 87, 89],
  ["Verde Heritage", "VRD", "GB", "#00665e", "#cedc00", 85, 84, 85, 86, 82],
  ["Bleu Alpine Sport", "BLU", "FR", "#2293d1", "#ff5ab3", 82, 83, 83, 80, 80],
  ["Kestrel Engineering", "KES", "US", "#f5f5f5", "#d5001c", 83, 80, 81, 79, 79],
  ["Sakura Dynamics", "SKR", "JP", "#8b5cf6", "#ffffff", 84, 82, 80, 82, 81],
  ["Atlântico F1", "ATL", "BR", "#22c55e", "#facc15", 81, 82, 82, 83, 84],
  ["Nordlicht", "NOR", "DE", "#9ca3af", "#38bdf8", 80, 81, 80, 85, 78],
];
const DRIVERS: [string, number, string, number, number, number, number][] = [
  // nome, número, país, idade, equipe (índice, -1 = livre), reserva, habilidade
  ["Luca Ferrante", 16, "IT", 27, 0, 0, 92], ["Rafael Monteiro", 11, "BR", 24, 0, 0, 89],
  ["George Ashford", 63, "GB", 28, 1, 0, 91], ["Kimi Lehtonen", 12, "FI", 21, 1, 0, 86],
  ["Max van Dael", 1, "NL", 28, 2, 0, 96], ["Théo Marchand", 6, "FR", 22, 2, 0, 84],
  ["Oliver Hayes", 4, "GB", 26, 3, 0, 92], ["Jack Sullivan", 81, "AU", 24, 3, 0, 91],
  ["Fernando Ibarra", 14, "ES", 43, 4, 0, 89], ["Ethan Clarke", 18, "CA", 27, 4, 0, 80],
  ["Pierre Valois", 10, "FR", 29, 5, 0, 84], ["Franco Benítez", 43, "AR", 22, 5, 0, 81],
  ["Esteban Rojas", 31, "MX", 29, 6, 0, 82], ["Olle Bergström", 87, "SE", 20, 6, 0, 80],
  ["Ren Takahashi", 22, "JP", 25, 7, 0, 84], ["Liam Carter", 30, "NZ", 23, 7, 0, 81],
  ["Gabriel Borges", 5, "BR", 21, 8, 0, 85], ["Nico Hartmann", 27, "DE", 38, 8, 0, 85],
  ["Carlos Serrano", 55, "ES", 31, 9, 0, 88], ["Alex Sutherland", 23, "TH", 29, 9, 0, 86],
  ["Felipe Duarte", 45, "BR", 20, 0, 1, 77], ["Harry Whitlock", 50, "GB", 19, 1, 1, 76],
  ["Matteo Greco", 34, "IT", 22, -1, 0, 79], ["Sofia Almeida", 77, "PT", 23, -1, 0, 81],
];

export async function seedUniverse(tx: Tx) {
  const rows = await tx.insert(teams).values(TEAMS.map(([name, shortName, nationality, color, color2, power, aero, chassis, reliability, pit]) => ({ name, shortName, nationality, color, color2, perf: { power, aero, chassis, reliability }, pitEfficiency: pit }))).returning();
  await tx.insert(drivers).values(
    DRIVERS.map(([name, number, nationality, age, team, reserve, o], i) => {
      const v = (k: number) => Math.max(50, Math.min(99, o + (((i * 7 + k * 13) % 9) - 4)));
      return {
        name, number, nationality, age, teamId: team < 0 ? null : rows[team].id,
        role: (team < 0 ? "livre" : reserve ? "reserva" : "titular") as "livre" | "reserva" | "titular",
        attrs: { overall: o, quali: v(1), race: v(2), consistency: v(3), wet: v(4), tyre: v(5), experience: Math.max(50, Math.min(99, 55 + (age - 19) * 3)), overtaking: v(6), control: v(7) },
      };
    }),
  );
}

export async function seedCircuits(tx: Tx) {
  return tx.insert(circuits).values(REAL_CIRCUITS.map((data) => ({ data }))).returning();
}

export async function createSeason(tx: Tx, name: string, year: number, circuitIds: number[]) {
  await tx.update(seasons).set({ active: false });
  const [season] = await tx.insert(seasons).values({ name, year, active: true }).returning();
  if (!circuitIds.length) return season;
  const list = await tx.select().from(circuits);
  const sprintKeys = ["shanghai", "miami", "canada", "silverstone", "zandvoort", "marina"];
  await tx.insert(rounds).values(
    circuitIds.map((id, i) => {
      const c = list.find((x) => x.id === id)!.data;
      const date = new Date(Date.UTC(year, 2, 8 + i * 12)).toISOString().slice(0, 10);
      return { seasonId: season.id, position: i + 1, circuitId: id, date, laps: c.laps, sprint: sprintKeys.includes(c.key ?? ""), sprintLaps: Math.max(1, Math.ceil(100 / c.lengthKm)), weather: "random" };
    }),
  );
  return season;
}

export async function ensureSeeded() {
  await db.transaction(async (tx) => {
    const inserted = await tx.insert(settings).values({ id: 1, data: DEFAULT_SETTINGS }).onConflictDoNothing().returning();
    if (!inserted.length) return;
    await tx.delete(sessions);
    await seedUniverse(tx);
    const cs = await seedCircuits(tx);
    await createSeason(tx, "Mundial de Fórmula", 2026, cs.map((c) => c.id));
  });
}
