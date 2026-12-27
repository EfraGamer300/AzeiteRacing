// Teste headless do motor: npx tsx scripts/sim.test.ts
import { REAL_CIRCUITS } from "../src/data/circuits";
import { createRace, step, trackCache, classification, resumeRed } from "../src/engine/race";
import { createQuali, stepQuali, qualiResults } from "../src/engine/qualifying";
import { DEFAULT_SETTINGS, type Entrant } from "../src/engine/types";

const entrants = (n: number): Entrant[] => Array.from({ length: n }, (_, i) => {
  const v = 94 - (i % 20);
  return { id: i + 1, name: "P" + (i + 1), code: "P" + i, number: i + 1, photo: "", teamId: Math.floor(i / 2) + 1, teamName: "T" + Math.floor(i / 2), color: "#f00", color2: "#fff",
    attrs: { overall: v, quali: v, race: v, consistency: v, wet: v, tyre: v, experience: v, overtaking: v, control: v }, perf: { power: v, aero: v, chassis: v, reliability: 85 }, pitEfficiency: 85 };
});

const tot = { sc: 0, vsc: 0, red: 0, over: 0, dnf: 0, stops: 0, inc: 0, races: 0, winGrid: 0 };
for (let r = 0; r < 46; r++) {
  const c = REAL_CIRCUITS[r % 23];
  const s = createRace({ type: "RACE", circuit: c, laps: c.laps, entrants: entrants(r % 7 === 6 ? 30 : 20), settings: DEFAULT_SETTINGS, weather: "random", setup: {}, seed: r * 991 + 7 });
  trackCache.set(s, c.path);
  let guard = 0;
  while (!s.finished && guard++ < 200000) { if (s.flag === "red") resumeRed(s, r % 2 ? "sc" : "standing"); step(s); }
  const res = classification(s);
  if (!s.finished) console.log("NAO TERMINOU", c.name, s.leaderLap, s.flag);
  if (res.some((x) => x.laps < 0 || (x.time != null && !isFinite(x.time)))) console.log("dado inválido", c.name);
  tot.races++; tot.sc += s.counters.sc; tot.vsc += s.counters.vsc; tot.red += s.counters.red; tot.over += s.counters.overtakes;
  tot.dnf += res.filter((x) => x.status === "DNF").length; tot.stops += s.pitStops.length / s.cars.length; tot.inc += s.counters.incidents; tot.winGrid += res[0].grid;
  if (r < 3) console.log(c.name, "t", (s.t / 60).toFixed(1), "min", "vencedor", res[0].driverName, "grid", res[0].grid, "FL", s.fastestLap?.time.toFixed(2), "gap2", res[1].gap, "last", res.filter((x) => x.status === "FIN").at(-1)?.gap, "eventos", s.events.length);
}
for (const k of Object.keys(tot) as (keyof typeof tot)[]) if (k !== "races") console.log(k, (tot[k] / tot.races).toFixed(2));

for (const n of [3, 20, 24]) {
  const q = createQuali({ type: "Q", circuit: REAL_CIRCUITS[2], entrants: entrants(n), settings: DEFAULT_SETTINGS, weather: "sunny", setup: {}, seed: n });
  let g = 0;
  while (!q.finished && g++ < 100000) stepQuali(q);
  const res = qualiResults(q);
  console.log("quali", n, q.finished, res.slice(0, 3).map((x) => `${x.driverName} ${x.time?.toFixed(3)}`).join(" | "), "sem tempo", res.filter((x) => x.time == null).length);
}
