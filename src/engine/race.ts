// Motor de corrida: passo fixo, determinístico e independente da interface.
import { COMPOUNDS, FAILURE_LABEL, type Car, type CircuitData, type Compound, type Entrant, type FailureKind, type Mode, type RaceState, type ResultRow, type SessionStats, type SimSettings } from "./types";
import { buildTrack, clamp, createWeather, fmtTime, gauss, idealClass, isSlick, profileAt, refLap, rnd, stepWeather, wearPenalty, wetMismatch, type InitialWeather } from "./core";
import { emit } from "./narration";

export const DT = 0.1;
export const PIT_HALF = 230; // metros de pit lane antes e depois da linha
const PIT_SPEED = 23;

export interface RaceInput {
  type: "RACE" | "SPRINT"; circuit: CircuitData; laps: number; entrants: Entrant[]; settings: SimSettings;
  weather: InitialWeather; setup: Record<number, number>; seed: number;
}

const dryPlan = (s: RaceState, sprint: boolean): { start: Compound; plan: Car["plan"] } => {
  const T = s.totalLaps;
  const lap = (f: number) => clamp(Math.round(T * f + (rnd(s) - 0.5) * T * 0.08), 1, Math.max(1, T - 1));
  if (sprint || T < 6) return { start: rnd(s) < 0.55 ? "MEDIUM" : "SOFT", plan: [] };
  const r = rnd(s), wear = s.traits.tyreWear * 0.85;
  if (r < 0.14 * wear) return { start: "SOFT", plan: [{ lap: lap(0.27), compound: "MEDIUM" }, { lap: lap(0.66), compound: "MEDIUM" }] };
  if (r < 0.24 * wear) return { start: "SOFT", plan: [{ lap: lap(0.25), compound: "HARD" }, { lap: lap(0.72), compound: "SOFT" }] };
  if (r < 0.55) return { start: "MEDIUM", plan: [{ lap: lap(0.42), compound: "HARD" }] };
  if (r < 0.75) return { start: "SOFT", plan: [{ lap: lap(0.3), compound: "HARD" }] };
  return { start: "HARD", plan: [{ lap: lap(0.62), compound: "MEDIUM" }] };
};

export function createRace(inp: RaceInput): RaceState {
  const length = inp.circuit.lengthKm * 1000;
  const baseLap = refLap(inp.circuit.lengthKm, inp.circuit.lapRecordMs);
  const seedBox = { seed: inp.seed };
  const weather = createWeather(seedBox, inp.weather, inp.circuit.traits.rainChance, baseLap * inp.laps, inp.settings.weatherChange);
  const s: RaceState = {
    kind: "race", type: inp.type, seed: seedBox.seed, t: 0, totalLaps: inp.laps, length, baseLap, traits: inp.circuit.traits, settings: inp.settings,
    weather, flag: "green", cars: [], sc: null, vscUntil: 0, yellow: null, events: [], nextEventId: 1, variants: {}, pitStops: [], fastestLap: null,
    counters: { sc: 0, vsc: 0, red: 0, incidents: 0, overtakes: 0 }, leaderLap: 0, restartAt: 0, started: false, finished: false, chequeredAt: 0, wasWet: weather.wetness > 0.1,
  };
  s.cars = inp.entrants.map((e, i) => {
    const ic = idealClass(weather.wetness);
    const dp = dryPlan(s, inp.type === "SPRINT");
    const start: Compound = ic === "SLICK" ? dp.start : ic;
    const dist = -8 - i * 8;
    return {
      ...e, grid: i + 1, dist, speed: 0, lapsDone: 0, position: i + 1, status: "running", compound: start, wear: 0, temp: COMPOUNDS[start].temp - 18,
      tyreLaps: 0, used: [start], mode: "normal", auto: true, plan: ic === "SLICK" ? dp.plan : [], box: null, pit: null,
      damage: { wing: 0, suspension: 0, floor: 0, engine: 0 }, failures: [], cooldown: 8, passTarget: null,
      delay: Math.max(0, 0.35 - e.attrs.experience * 0.002 + rnd(s) * 0.45), off: 0,
      lapStart: 0, lastLap: null, bestLap: null, noise: 0, lapNeutral: false, splits: [], gap: 0, interval: 0, finishTime: null,
      penalty: 0, dsq: false, reason: "", pits: 0, setup: inp.setup[e.id] ?? 0,
    } satisfies Car;
  });
  return s;
}

/** Tempo de volta teórico atual do carro, considerando piloto, carro, pneus, clima e danos. */
export function carLapTime(s: RaceState, c: Car): number {
  const a = c.attrs, p = c.perf, pw = s.traits.power, w = s.weather.wetness;
  const skill = a.race * 0.5 + a.overall * 0.3 + a.control * 0.2;
  const car = p.power * pw + p.aero * (1 - pw) * 0.7 + p.chassis * (0.3 + (1 - pw) * 0.3);
  const carNorm = car / (pw + (1 - pw) * 0.7 + 0.3 + (1 - pw) * 0.3);
  let f = 1 + (85 - skill) * 0.00075 + (85 - carNorm) * 0.0012 - c.setup * 0.0035;
  f += COMPOUNDS[c.compound].pace + wearPenalty(c.wear);
  f += Math.max(0, Math.abs(c.temp - COMPOUNDS[c.compound].temp) - 10) * 0.00035;
  f += wetMismatch(c.compound, w) + w * 0.085 + w * Math.max(-10, 85 - a.wet) * 0.0007;
  f += 0.028 * clamp(1 - c.dist / (s.totalLaps * s.length), 0, 1); // combustível
  f += c.mode === "push" ? -0.005 : c.mode === "save" ? 0.007 : 0;
  f += c.damage.wing * 0.00035 + c.damage.suspension * 0.0005 + c.damage.floor * 0.0003 + c.damage.engine * 0.0006;
  for (const k of c.failures) f += { engine: 0.016, gearbox: 0.012, cooling: 0.009, brakes: 0.011, hydraulics: 0.01, electrical: 0.018 }[k];
  if (c.status === "running" && c.compound === "INTER" && c.wear > 0.95) f += 0.03;
  if (c.wear >= 1) f += 0.05;
  return s.baseLap * (f + c.noise);
}

const active = (c: Car) => c.status === "running" || c.status === "pit";

export function ordered(s: RaceState): Car[] {
  return [...s.cars].sort((a, b) => {
    const rank = (c: Car) => (c.dsq ? 3 : c.status === "out" ? 2 : c.finishTime != null ? 0 : 1);
    if (rank(a) !== rank(b)) return rank(a) - rank(b);
    if (rank(a) === 0) return b.lapsDone - a.lapsDone || a.finishTime! - b.finishTime!;
    return b.dist - a.dist;
  });
}

// ---------- Neutralizações ----------
export function deploySC(s: RaceState) {
  if (s.flag === "red" || s.flag === "chequered" || s.finished) return;
  const leader = ordered(s)[0];
  if (s.sc) { s.sc.minDist = Math.max(s.sc.minDist, s.sc.dist + s.length * 1.5); s.sc.ending = false; return; }
  s.vscUntil = 0; s.yellow = null; s.flag = "sc"; s.counters.sc++;
  s.sc = { dist: leader.dist + 180, minDist: leader.dist + 180 + s.length * 2.2, ending: false };
  for (const c of s.cars) c.passTarget = null;
  emit(s, "scOut");
}
export function endSC(s: RaceState) {
  if (s.sc && !s.sc.ending) { s.sc.minDist = s.sc.dist; s.sc.ending = true; emit(s, "scIn"); }
}
export function deployVSC(s: RaceState) {
  if (s.flag !== "green" && s.flag !== "yellow") return;
  s.flag = "vsc"; s.yellow = null; s.vscUntil = s.t + s.settings.vscSeconds * (0.75 + rnd(s) * 0.5); s.counters.vsc++;
  for (const c of s.cars) c.passTarget = null;
  emit(s, "vsc");
}
export function endVSC(s: RaceState) {
  if (s.flag === "vsc") { s.flag = "green"; s.vscUntil = 0; emit(s, "vscEnd"); }
}
export function yellowFlag(s: RaceState, at?: number) {
  if (s.flag !== "green" && s.flag !== "yellow") return;
  const leader = ordered(s)[0];
  s.yellow = { s: at ?? (((leader.dist + 600) % s.length) + s.length) % s.length, until: s.t + 25 };
  s.flag = "yellow"; emit(s, "yellow");
}
export function clearTrack(s: RaceState) {
  if (s.flag === "red" || s.flag === "chequered") return;
  if (s.sc) return endSC(s);
  if (s.flag === "vsc") return endVSC(s);
  s.yellow = null; s.flag = "green"; emit(s, "clear");
}
export function redFlag(s: RaceState) {
  if (s.flag === "red" || s.flag === "chequered" || s.finished) return;
  s.flag = "red"; s.sc = null; s.vscUntil = 0; s.yellow = null; s.counters.red++;
  for (const c of s.cars) { if (c.status === "pit") { c.status = "running"; c.pit = null; } c.speed = 0; c.passTarget = null; }
  emit(s, "red");
}
/** Retoma após bandeira vermelha: largada parada ou atrás do Safety Car. Reparos e pneus livres. */
export function resumeRed(s: RaceState, mode: "standing" | "sc") {
  if (s.flag !== "red") return;
  const order = ordered(s).filter(active);
  if (!order.length) return;
  const lead = order[0], L = s.length;
  const leadLaps = Math.max(0, Math.floor(lead.dist / L)), ref = lead.dist;
  order.forEach((c, i) => {
    const behind = Math.max(0, Math.floor((ref - c.dist) / L));
    c.dist = (leadLaps - behind) * L - 8 - i * 8;
    c.lapsDone = Math.max(0, leadLaps - behind - 1);
    c.lapNeutral = true; c.splits = []; c.cooldown = 8; c.delay = mode === "standing" ? rnd(s) * 0.6 : 0;
    c.damage.wing = 0; c.damage.suspension = Math.min(c.damage.suspension, 20); c.off = 0;
    const ic = idealClass(s.weather.wetness);
    const comp: Compound = c.box ?? (ic !== "SLICK" ? ic : c.plan[0]?.compound ?? (s.totalLaps - leadLaps > s.totalLaps * 0.45 ? "HARD" : "MEDIUM"));
    fitTyre(c, comp); c.temp = COMPOUNDS[comp].temp - 20;
    if (c.box || c.plan[0]?.compound === comp) c.plan.shift();
    c.box = null;
  });
  s.started = mode !== "standing";
  if (mode === "standing") { s.flag = "green"; s.started = false; emit(s, "restart", undefined, undefined, "nova largada parada"); }
  else { s.flag = "green"; emit(s, "restart", undefined, undefined, "relargada atrás do Safety Car"); deploySC(s); if (s.sc) s.sc.minDist = s.sc.dist + L * 0.8; }
  s.restartAt = s.t;
}

function fitTyre(c: Car, comp: Compound) {
  c.compound = comp; c.wear = 0; c.tyreLaps = 0; c.temp = COMPOUNDS[comp].temp - 30;
  if (!c.used.includes(comp)) c.used.push(comp);
}

export function addPenalty(s: RaceState, id: number, seconds: number) {
  const c = s.cars.find((x) => x.id === id);
  if (!c) return;
  c.penalty += seconds;
  emit(s, "penalty", c, undefined, `+${seconds} segundos`);
}
export function disqualify(s: RaceState, id: number) {
  const c = s.cars.find((x) => x.id === id);
  if (!c || c.dsq) return;
  c.dsq = true; c.status = "out"; c.reason = "Desclassificado";
  emit(s, "penalty", c, undefined, "DESCLASSIFICADO", 3);
}
export function retireCar(s: RaceState, c: Car, reason: string) {
  c.status = "out"; c.reason = reason; c.speed = 0; c.pit = null; c.passTarget = null;
}

// ---------- Estratégia ----------
export function requestBox(s: RaceState, id: number, compound: Compound | null) {
  const c = s.cars.find((x) => x.id === id);
  if (!c) return;
  c.box = compound; c.auto = false;
  if (!compound && c.plan[0] && c.plan[0].lap <= c.lapsDone + 1) c.plan.shift();
}
export function setMode(s: RaceState, id: number, mode: Mode) {
  const c = s.cars.find((x) => x.id === id);
  if (c) { c.mode = mode; c.auto = false; }
}
export function shiftStop(s: RaceState, id: number, laps: number) {
  const c = s.cars.find((x) => x.id === id);
  if (!c?.plan[0]) return;
  c.plan[0].lap = clamp(c.plan[0].lap + laps, c.lapsDone + 1, s.totalLaps - 1);
}

function strategyAI(s: RaceState, c: Car) {
  const left = s.totalLaps - c.lapsDone, w = s.weather.wetness;
  const ic = idealClass(w), cur = isSlick(c.compound) ? "SLICK" : c.compound;
  const slickChoice: Compound = left < s.totalLaps * 0.28 ? "SOFT" : left < s.totalLaps * 0.5 ? "MEDIUM" : "HARD";
  if (ic !== cur && left > 1 && !c.box) {
    // hesitação: cada equipe reage em momentos diferentes
    const urgency = wetMismatch(c.compound, w) - (ic === "SLICK" ? 0 : wetMismatch(ic, w));
    if (urgency > 0.012 && rnd(s) < 0.35 + urgency * 4) { c.box = ic === "SLICK" ? slickChoice : ic; c.plan = []; }
  }
  if (c.box && !c.failures.length && !c.reason && (isSlick(c.box) ? "SLICK" : c.box) !== ic && c.wear < 0.7 && !c.damage.wing) c.box = null;
  if (!c.box && c.wear > 0.8 && left > 2) c.box = ic === "SLICK" ? slickChoice : ic;
  if (!c.box && s.sc && !s.sc.ending && c.wear > 0.3 && left > 5 && c.plan[0] && c.plan[0].lap - c.lapsDone < s.totalLaps * 0.25) {
    c.box = c.plan.shift()!.compound;
  }
}

// ---------- Incidentes ----------
function neutralize(s: RaceState, severity: 1 | 2 | 3 | 4, at: number) {
  const k = s.settings.scFrequency;
  if (severity === 4 && s.settings.autoRedFlag && rnd(s) < 0.3) return redFlag(s);
  if (severity >= 3) return rnd(s) < 0.65 * k ? deploySC(s) : deployVSC(s);
  if (severity === 2) {
    const r = rnd(s);
    if (r < 0.18 * k) return deploySC(s);
    if (r < 0.7 * k) return deployVSC(s);
  }
  yellowFlag(s, at);
}
const trackPos = (s: RaceState, c: Car) => ((c.dist % s.length) + s.length) % s.length;

function crashOut(s: RaceState, c: Car, reason: string) {
  c.damage.wing = 100; c.damage.suspension = 100;
  retireCar(s, c, reason);
}

function driverError(s: RaceState, c: Car) {
  s.counters.incidents++;
  const r = rnd(s), wet = s.weather.wetness;
  const crashShare = 0.07 + wet * 0.1 + s.traits.safetyCar * 0.05;
  if (r < crashShare) {
    emit(s, "crash", c); crashOut(s, c, "Acidente");
    neutralize(s, rnd(s) < 0.07 + wet * 0.08 ? 4 : rnd(s) < 0.6 ? 3 : 2, trackPos(s, c));
  } else if (r < crashShare + 0.1) {
    c.damage.wing = Math.min(100, c.damage.wing + 30 + rnd(s) * 45); c.off = 2;
    emit(s, "wing", c); if (c.auto) c.box = c.box ?? c.compound;
  } else if (r < crashShare + 0.15) {
    c.damage.suspension = Math.min(100, c.damage.suspension + 15 + rnd(s) * 30); c.damage.floor += 10; c.off = 1.5; emit(s, "susp", c);
  } else if (r < crashShare + 0.38) {
    c.off = 5 + rnd(s) * 6; c.wear += 0.05; emit(s, "spin", c); yellowFlag(s, trackPos(s, c));
    if (rnd(s) < 0.08) neutralize(s, 2, trackPos(s, c));
  } else { c.off = 1 + rnd(s) * 1.8; c.wear += 0.025; emit(s, "lockup", c); }
}

function collision(s: RaceState, a: Car, b: Car) {
  s.counters.incidents++;
  const r = rnd(s);
  if (r < 0.42) { a.off += 1 + rnd(s); b.off += 1 + rnd(s) * 1.5; a.damage.floor += 5; emit(s, "contact", a, b); }
  else if (r < 0.66) { a.damage.wing = Math.min(100, a.damage.wing + 35 + rnd(s) * 40); a.off += 1; b.off += 1.5; emit(s, "contactWing", a, b); if (a.auto) a.box = a.box ?? a.compound; }
  else if (r < 0.79) { puncture(s, b, false); a.off += 0.8; emit(s, "contactPunct", a, b); }
  else if (r < 0.87) { b.damage.suspension = Math.min(100, b.damage.suspension + 45); b.off += 3; a.off += 1; emit(s, "contact", a, b); emit(s, "susp", b); }
  else if (r < 0.97) { emit(s, "contactOut", a, b); crashOut(s, b, "Colisão"); a.damage.wing += 20; a.off += 2; neutralize(s, rnd(s) < 0.6 ? 3 : 2, trackPos(s, b)); }
  else { emit(s, "contactBoth", a, b); crashOut(s, a, "Colisão"); crashOut(s, b, "Colisão"); neutralize(s, rnd(s) < 0.35 ? 4 : 3, trackPos(s, b)); }
  if (r >= 0.42 && rnd(s) < 0.35) addPenalty(s, a.id, rnd(s) < 0.7 ? 5 : 10);
}

function puncture(s: RaceState, c: Car, narrate = true) {
  c.wear = 1.2; if (narrate) emit(s, "puncture", c);
  c.box = isSlick(c.compound) ? "MEDIUM" : c.compound;
}

function mechanical(s: RaceState, c: Car, k: FailureKind) {
  s.counters.incidents++;
  const terminal = { engine: 0.6, gearbox: 0.5, cooling: 0.25, brakes: 0.35, hydraulics: 0.6, electrical: 0.3 }[k];
  const fixable = { engine: 0, gearbox: 0, cooling: 0.7, brakes: 0.5, hydraulics: 0.2, electrical: 0.9 }[k];
  const label = FAILURE_LABEL[k];
  if (rnd(s) < terminal) {
    emit(s, "failOut", c, undefined, label);
    if (rnd(s) < 0.45) { c.box = c.compound; c.failures.push(k); c.reason = `Falha: ${label}`; c.plan = [{ lap: -1, compound: c.compound }]; }
    else { retireCar(s, c, `Falha: ${label}`); const r = rnd(s); neutralize(s, r < 0.2 ? 3 : r < 0.65 ? 2 : 1, trackPos(s, c)); }
    return;
  }
  c.failures.push(k);
  if (k === "engine") c.damage.engine += 15;
  if (rnd(s) < fixable) { emit(s, "failPit", c, undefined, label); c.box = c.box ?? c.compound; }
  else emit(s, "failMinor", c, undefined, label);
}

function randomEvents(s: RaceState, c: Car, moved: number) {
  const frac = moved / (s.totalLaps * s.length); // fração da corrida percorrida neste passo
  const set = s.settings, a = c.attrs, w = s.weather.wetness;
  let p = 0.13 * set.incidentRate * frac;
  p *= clamp(1 + (82 - (a.consistency * 0.6 + a.control * 0.4)) * 0.035, 0.35, 3);
  p *= 1 + w * 1.6 + wetMismatch(c.compound, w) * 25;
  if (c.wear > 0.7) p *= 1 + (c.wear - 0.7) * 5;
  if (c.mode === "push") p *= 1.45; if (c.mode === "save") p *= 0.75;
  p *= 0.65 + s.traits.safetyCar * 0.7;
  p *= 1 + c.damage.suspension * 0.012 + (c.failures.includes("brakes") ? 1 : 0);
  if (rnd(s) < p) return driverError(s, c);
  if (rnd(s) < 0.018 * set.punctureRate * frac * (1 + Math.max(0, c.wear - 0.6) * 6) && c.wear < 1) return puncture(s, c);
  for (const k of Object.keys(set.failures) as FailureKind[]) {
    if (!c.failures.includes(k) && rnd(s) < set.failures[k] * frac * clamp(1 + (85 - c.perf.reliability) * 0.04, 0.3, 3) * (c.mode === "push" ? 1.25 : 1)) return mechanical(s, c, k);
  }
}

// ---------- Boxes ----------
function enterPit(s: RaceState, c: Car) {
  c.status = "pit"; c.passTarget = null;
  c.pit = { progress: -PIT_HALF, stop: 0, done: false, entered: s.t };
  emit(s, "pitIn", c);
}

function serviceStop(s: RaceState, c: Car) {
  const set = s.settings;
  let dur = set.pitBase + Math.max(0, 100 - c.pitEfficiency) * 0.02 + Math.abs(gauss(s)) * 0.25;
  const error = rnd(s) < set.pitErrorProb * (1 + (85 - c.pitEfficiency) * 0.025);
  if (error) dur += 2.5 + rnd(s) * 6;
  const repairs: string[] = [];
  if (c.damage.wing > 5) { dur += set.repairTime * (0.6 + c.damage.wing / 200); repairs.push("asa"); c.damage.wing = 0; }
  if (c.damage.suspension > 25) { dur += set.repairTime * 1.5; repairs.push("suspensão"); c.damage.suspension = 15; }
  const fix: FailureKind[] = c.failures.filter((k) => k !== "engine" && k !== "gearbox");
  if (fix.length && !c.reason) { dur += set.repairTime * fix.length; repairs.push(...fix.map((k) => FAILURE_LABEL[k])); c.failures = c.failures.filter((k) => !fix.includes(k)); }
  if (c.penalty > 0 && c.penalty <= 10) { dur += c.penalty; repairs.push(`punição ${c.penalty}s`); c.penalty = 0; }
  const planned = c.plan[0];
  const comp = c.box ?? planned?.compound ?? c.compound;
  if (planned && (planned.lap <= c.lapsDone + 2 || planned.compound === comp)) c.plan.shift();
  c.box = null;
  return { dur, error, comp, repairs: repairs.join(", ") };
}

function stepPit(s: RaceState, c: Car, dt: number) {
  const pit = c.pit!;
  let move = PIT_SPEED * dt;
  if (pit.stop > 0) {
    pit.stop = Math.max(0, pit.stop - dt); c.speed = 0; return;
  }
  if (!pit.done && pit.progress + move >= 0) {
    move = -pit.progress;
    pit.done = true;
    if (c.reason.startsWith("Falha")) { emit(s, "retirePit", c); retireCar(s, c, c.reason); return; }
    const from = c.compound, r = serviceStop(s, c);
    fitTyre(c, r.comp); c.pits++;
    pit.stop = r.dur;
    const info = `${fmtTime(r.dur)}s, ${COMPOUNDS[r.comp].label}`;
    s.pitStops.push({ driverId: c.id, driver: c.name, team: c.teamName, lap: c.lapsDone + 1, duration: +r.dur.toFixed(2), laneTime: +((2 * PIT_HALF) / PIT_SPEED + r.dur).toFixed(2), from, to: r.comp, error: r.error, repairs: r.repairs });
    if (r.error) emit(s, "pitSlow", c, undefined, `${r.dur.toFixed(1)}s`);
    else if (r.dur < s.settings.pitBase + 0.25) emit(s, "pitFast", c, undefined, `${r.dur.toFixed(1)}s`);
    else emit(s, "pit", c, undefined, info);
  }
  pit.progress += move; c.dist += move; c.speed = PIT_SPEED;
  if (pit.progress >= PIT_HALF) { c.status = "running"; c.pit = null; c.cooldown = 5; }
}

// ---------- Passo principal ----------
export function step(s: RaceState, dt = DT) {
  if (s.finished || s.flag === "red") return;
  const L = s.length;
  if (!s.started) { s.started = true; emit(s, "start"); s.restartAt = s.t; }
  const restartAt = s.restartAt;
  s.t += dt;

  // clima + narração do clima
  const before = s.weather.rain, wBefore = s.weather.wetness;
  stepWeather(s.weather, s.t, dt);
  const now = s.weather.rain;
  const crossed = (x: number) => (before <= x && now > x);
  if (crossed(0.03)) emit(s, "rainStart");
  if (crossed(0.34) || crossed(0.67)) emit(s, "rainUp");
  if (before > 0.34 && now <= 0.34) emit(s, "rainDown");
  if (before > 0.03 && now <= 0.03) emit(s, "rainStop");
  if (wBefore > 0.2 && s.weather.wetness <= 0.2 && now < 0.05) emit(s, "drying");
  if (s.weather.wetness > 0.1) s.wasWet = true;
  if (now > 0.93 && s.settings.autoRedFlag && s.counters.red === 0 && !s.chequeredAt) return redFlag(s);

  const track = trackCache.get(s);
  const refSpeed = (frac: number) => (L / (s.baseLap * (1 + s.weather.wetness * 0.085))) * profileAt(track, frac) * track.norm;

  // neutralizações
  if (s.flag === "vsc" && s.t >= s.vscUntil) endVSC(s);
  if (s.yellow && s.t >= s.yellow.until) { s.yellow = null; if (s.flag === "yellow") s.flag = "green"; }
  let leader: Car | undefined;
  for (const c of s.cars) if (active(c) && c.finishTime == null && (!leader || c.dist > leader.dist)) leader = c;
  if (s.sc) {
    const sc = s.sc, frac = ((sc.dist / L) % 1 + 1) % 1;
    const prev = sc.dist;
    sc.dist += refSpeed(frac) * 0.55 * dt;
    if (!sc.ending && sc.dist >= sc.minDist) { sc.ending = true; emit(s, "scIn"); }
    const entry = L - PIT_HALF;
    if (sc.ending && Math.floor((sc.dist - entry) / L) > Math.floor((prev - entry) / L)) {
      s.sc = null; s.flag = "green"; s.restartAt = s.t - 10; emit(s, "scEnd");
    }
  }

  const neutral = s.flag === "sc" || s.flag === "vsc";
  const run = s.cars.filter((c) => c.status === "running");
  const moves = new Map<number, number>();
  const laps = new Map<number, number>();

  for (const c of run) {
    const frac = (((c.dist / L) % 1) + 1) % 1;
    const lt = carLapTime(s, c);
    laps.set(c.id, lt);
    const prof = profileAt(track, frac);
    let v = (L / lt) * prof * track.norm * (1 - s.weather.wetness * 0.06 * (1 - prof));
    if (c.finishTime != null) v *= 0.55;
    if (s.flag === "vsc") v = refSpeed(frac) * 0.64;
    if (s.sc) v = Math.min(v * 0.85, refSpeed(frac) * 0.76);
    if (s.yellow) {
      const d = (s.yellow.s - frac * L + L) % L;
      if (d < 350 || d > L - 100) v *= 0.82;
    }
    if (s.t - restartAt < 9) v *= clamp(0.18 + (s.t - restartAt) / 9, 0, 1) * (s.t - restartAt < c.delay ? 0 : 1);
    if (c.off > 0) { c.off = Math.max(0, c.off - dt); v *= 0.18; }
    let move = v * dt;
    if (s.sc) {
      const room = s.sc.dist - c.dist;
      // líder (e quem está na volta dele) não passa o Safety Car
      if (c === leader && room - move < 16) move = Math.max(0, room - 16);
    }
    moves.set(c.id, move);
  }

  // tráfego e ultrapassagens (ordem física na pista)
  const onTrack = run.filter((c) => c.finishTime == null).sort((a, b) => trackPos(s, b) - trackPos(s, a));
  const n = onTrack.length;
  const gridPhase = s.t - restartAt < 7;
  for (let i = 0; i < n && n > 1; i++) {
    const c = onTrack[i], ahead = onTrack[(i - 1 + n) % n];
    c.cooldown -= dt;
    const gap = (trackPos(s, ahead) - trackPos(s, c) + L) % L;
    let move = moves.get(c.id)!;
    const am = moves.get(ahead.id) ?? 0;
    const minGap = s.sc ? 20 : 5;
    if (gap > L / 2 || gap + am - move >= minGap) continue;
    const hold = () => { moves.set(c.id, Math.max(am * 0.6, Math.min(move, gap + am - minGap))); };
    if (neutral || s.yellow) { if (ahead.off <= 0) hold(); continue; }
    if (gridPhase) continue;
    const lapDiff = c.dist - ahead.dist;
    if (lapDiff > L * 0.5) { move *= 0.97; moves.set(c.id, move); continue; } // bandeira azul
    if (ahead.off > 0 || c.passTarget === ahead.id) continue;
    if (c.cooldown <= 0 && c.off <= 0) {
      const delta = (laps.get(ahead.id) ?? s.baseLap) - laps.get(c.id)!;
      const prof = profileAt(track, trackPos(s, c) / L);
      let p = s.traits.overtaking * (0.2 + clamp(delta, -0.5, 2.5) * 0.3) + (c.attrs.overtaking - ahead.attrs.control) * 0.003;
      if (prof < 0.5) p *= 0.6; // difícil passar em curvas lentas
      if (delta > 2.5) p = 0.9;
      if (lapDiff < -L * 0.5) p *= 0.5; // descontar volta
      p = clamp(p, delta > 0 ? 0.015 : 0.004, 0.92);
      c.cooldown = 4 + rnd(s) * 7;
      let cp = 0.0032 * s.settings.collisionRate * (1 + s.weather.wetness * 1.8) * (1 + Math.max(0, 80 - c.attrs.control) * 0.03 + Math.max(0, 80 - c.attrs.consistency) * 0.02);
      if (c.mode === "push") cp *= 1.4;
      if (rnd(s) < cp) { collision(s, c, ahead); hold(); if ((s.flag as string) === "red") return; continue; }
      if (rnd(s) < p) { c.passTarget = ahead.id; continue; }
    }
    hold();
    c.wear += 0.000012 * dt * 10 * (1 - c.attrs.tyre / 200); // ar sujo
  }

  // aplica movimento
  const passes: [Car, Car][] = [];
  for (const c of s.cars) if (c.status === "running" && c.passTarget != null) {
    const t = s.cars.find((x) => x.id === c.passTarget);
    if (!t || t.status !== "running") c.passTarget = null;
  }
  for (const c of s.cars) {
    if (c.status === "pit") { const prev = c.dist; stepPit(s, c, dt); crossLine(s, c, prev); continue; }
    if (c.status !== "running") continue;
    const move = moves.get(c.id) ?? 0, prev = c.dist;
    c.dist += move; c.speed = move / dt;
    if (c.finishTime != null) continue;

    // desgaste e temperatura
    const T = Math.max(8, s.totalLaps);
    let rate = 0.75 / (COMPOUNDS[c.compound].life * T);
    rate *= s.traits.tyreWear * (1 + (80 - c.attrs.tyre) * 0.008) * (c.mode === "push" ? 1.35 : c.mode === "save" ? 0.7 : 1);
    if (neutral) rate *= 0.3;
    if (c.compound === "INTER" && s.weather.wetness < 0.15) rate *= 2.6;
    if (c.compound === "WET" && s.weather.wetness < 0.4) rate *= 3.5;
    if (isSlick(c.compound) && s.weather.wetness > 0.3) rate *= 0.6;
    c.wear += (rate * move) / L;
    let tt = COMPOUNDS[c.compound].temp + (c.mode === "push" ? 9 : c.mode === "save" ? -8 : 0) - (neutral ? 28 : 0);
    if (!isSlick(c.compound)) tt += (0.45 - s.weather.wetness) * 45;
    else tt -= s.weather.wetness * 30;
    c.temp += (tt - c.temp) * Math.min(1, dt / 28);
    if (neutral) c.lapNeutral = true;

    // entrada nos boxes
    const sPrev = ((prev % L) + L) % L, entry = L - PIT_HALF;
    if (prev > 0 && sPrev < entry && sPrev + move >= entry && !s.chequeredAt) {
      const planned = c.plan[0];
      if (planned && planned.lap >= 0 && c.lapsDone + 1 >= planned.lap && !c.box) c.box = planned.compound;
      if (c.box) { c.dist = prev + (entry - sPrev); enterPit(s, c); continue; }
    }
    // ultrapassagem concluída
    if (c.passTarget != null) {
      const t = s.cars.find((x) => x.id === c.passTarget)!;
      const g = (trackPos(s, c) - trackPos(s, t) + L) % L;
      if (g > 4 && g < L / 2) { passes.push([c, t]); c.passTarget = null; c.cooldown = 3; t.cooldown = Math.max(t.cooldown, 6); }
    }
    crossLine(s, c, prev);
    if (!neutral && s.t - restartAt > 6 && c.finishTime == null && c.status === "running") randomEvents(s, c, move);
    if ((s.flag as string) === "red") return;
    if (c.wear > 1.6 && c.status === "running") { retireCar(s, c, "Pneu destruído"); neutralize(s, 2, trackPos(s, c)); }
  }

  // posições, intervalos e narração de ultrapassagens
  const order = ordered(s);
  order.forEach((c, i) => (c.position = i + 1));
  for (const [c, t] of passes) {
    if (Math.abs(c.dist - t.dist) > L * 0.5 || c.position > t.position) continue;
    s.counters.overtakes++;
    if (c.position === 1) emit(s, "lead", c, t);
    else if (c.position <= 3) emit(s, "overtakeTop", c, t, String(c.position));
    else emit(s, "overtake", c, t, String(c.position), c.position <= 10 ? 1 : 0);
  }
  updateGaps(s, order);

  if (s.chequeredAt && (s.cars.every((c) => c.finishTime != null || c.status === "out") || s.t - s.chequeredAt > s.baseLap * 2.2)) finishRace(s);
  if (!s.cars.some(active)) finishRace(s);
}

// cache do traçado por sessão (não é salvo no estado)
const trackStore = new WeakMap<RaceState, ReturnType<typeof buildTrack>>();
export const trackCache = {
  get(s: RaceState) { const t = trackStore.get(s); if (!t) throw new Error("Traçado não vinculado"); return t; },
  set(s: RaceState, path: number[][]) { trackStore.set(s, buildTrack(path)); },
};

function crossLine(s: RaceState, c: Car, prev: number) {
  const L = s.length;
  // splits para calcular intervalos em tempo
  const SEG = L / 40, k = Math.floor(c.dist / SEG);
  if (k !== Math.floor(prev / SEG) && k >= 0) { c.splits.push([k, s.t]); if (c.splits.length > 90) c.splits.shift(); }
  const done = Math.floor(c.dist / L);
  if (done <= c.lapsDone || c.dist < 0 || c.finishTime != null) return;
  // instante exato do cruzamento da linha, interpolado dentro do passo
  const crossedAt = s.t - (c.dist - done * L) / Math.max(c.speed, 5);
  const lapTime = crossedAt - c.lapStart;
  c.lapsDone = done; c.lapStart = crossedAt; c.tyreLaps++;
  c.noise = gauss(s) * (100 - c.attrs.consistency) * 0.00016 * (1 + s.weather.wetness);
  if (done > 1) {
    c.lastLap = lapTime;
    if (!c.lapNeutral && c.status === "running") {
      if (c.bestLap == null || lapTime < c.bestLap) c.bestLap = lapTime;
      if (done > 2 && (!s.fastestLap || lapTime < s.fastestLap.time)) {
        s.fastestLap = { driverId: c.id, driver: c.name, time: lapTime, lap: done };
        emit(s, "fastest", c, undefined, fmtTime(lapTime));
      }
    }
  }
  c.lapNeutral = s.flag === "sc" || s.flag === "vsc" || c.status === "pit";

  if (done > s.leaderLap) {
    s.leaderLap = done;
    if (done === s.totalLaps - 1) emit(s, "lastLap", c);
  }
  if (done >= s.totalLaps && !s.chequeredAt) {
    s.chequeredAt = s.t; s.flag = "chequered"; s.sc = null; s.yellow = null; s.vscUntil = 0;
    c.finishTime = crossedAt; emit(s, "win", c);
  } else if (s.chequeredAt) {
    c.finishTime = crossedAt;
    const pos = s.cars.filter((x) => x.finishTime != null && x.lapsDone >= c.lapsDone).length;
    if (done >= s.totalLaps && pos <= 3) emit(s, "podium", c, undefined, String(pos));
  }
  if (c.auto && c.finishTime == null && c.status === "running") {
    strategyAI(s, c);
    const close = c.interval > 0 && c.interval < 1.2;
    c.mode = c.wear > 0.62 ? "save" : close && c.wear < 0.45 ? "push" : "normal";
  }
}

function updateGaps(s: RaceState, order: Car[]) {
  const lead = order[0];
  const timeAt = (c: Car, k: number) => { for (let i = c.splits.length - 1; i >= 0; i--) if (c.splits[i][0] === k) return c.splits[i][1]; return null; };
  const diff = (a: Car, b: Car) => {
    const last = b.splits[b.splits.length - 1];
    if (last) { const ta = timeAt(a, last[0]); if (ta != null) return Math.max(0, last[1] - ta); }
    return Math.max(0, ((a.dist - b.dist) / s.length) * s.baseLap);
  };
  order.forEach((c, i) => {
    if (i === 0) { c.gap = 0; c.interval = 0; return; }
    const chequer = (a: Car) => (a.finishTime != null && c.finishTime != null ? c.finishTime - a.finishTime + (a.lapsDone - c.lapsDone) * s.baseLap : null);
    c.gap = chequer(lead) ?? diff(lead, c);
    const a = order[i - 1];
    c.interval = chequer(a) ?? diff(a, c);
  });
}

export function finishRace(s: RaceState) {
  if (s.finished) return;
  s.finished = true; s.flag = "chequered"; s.sc = null;
  for (const c of s.cars) if (active(c) && c.finishTime == null) { c.finishTime = s.t + Math.max(0, (s.totalLaps * s.length - c.dist) / s.length) * s.baseLap; }
  // regra dos dois compostos
  if (s.settings.twoCompoundRule && s.type === "RACE" && !s.wasWet && s.counters.red === 0 && s.totalLaps >= 10) {
    for (const c of s.cars) if (c.status !== "out" && c.used.filter(isSlick).length < 2 && c.used.every(isSlick)) addPenalty(s, c.id, 30);
  }
}

export function classification(s: RaceState): ResultRow[] {
  const L = s.length;
  const fin = s.cars.filter((c) => !c.dsq && c.status !== "out").sort((a, b) => b.lapsDone - a.lapsDone || (a.finishTime ?? 1e12) + a.penalty - ((b.finishTime ?? 1e12) + b.penalty) || b.dist - a.dist);
  const out = s.cars.filter((c) => !c.dsq && c.status === "out").sort((a, b) => b.dist - a.dist);
  const dsq = s.cars.filter((c) => c.dsq);
  const win = fin[0];
  return [...fin, ...out, ...dsq].map((c, i) => {
    const status = c.dsq ? "DSQ" : c.status === "out" ? "DNF" : "FIN";
    const time = status === "FIN" && c.finishTime != null ? c.finishTime + c.penalty : null;
    let gap = status === "FIN" ? "" : status;
    if (status === "FIN" && i > 0) gap = win.lapsDone > c.lapsDone ? `+${win.lapsDone - c.lapsDone} volta(s)` : `+${((time ?? 0) - (win.finishTime! + win.penalty)).toFixed(3)}`;
    return {
      pos: i + 1, grid: c.grid, driverId: c.id, driverName: c.name, number: c.number, teamId: c.teamId, teamName: c.teamName, color: c.color,
      laps: Math.min(s.totalLaps, status === "FIN" ? c.lapsDone : Math.max(0, Math.floor(c.dist / L))), time, gap, bestLap: c.bestLap,
      status, reason: c.reason, penalty: c.penalty, pits: c.pits, stints: c.used,
    } satisfies ResultRow;
  });
}

export function raceStats(s: RaceState): SessionStats {
  const inc = ["crash", "contact", "contactWing", "contactPunct", "contactOut", "contactBoth", "spin", "wing", "puncture", "failOut", "failPit", "failMinor", "lockup", "susp", "scOut", "vsc", "red", "penalty"];
  return {
    pitStops: s.pitStops, fastestLap: s.fastestLap, counters: s.counters,
    incidents: s.events.filter((e) => inc.includes(e.type)).map((e) => ({ lap: e.lap, text: e.text, drivers: e.drivers, type: e.type })),
  };
}

/** Avança até o próximo acontecimento relevante (no máximo ~3 voltas). */
export function advanceToNextEvent(s: RaceState) {
  const from = s.nextEventId;
  const limit = s.t + s.baseLap * 3;
  while (!s.finished && s.flag !== "red" && s.t < limit) {
    step(s);
    if (s.events.some((e) => e.id >= from && e.priority >= 1)) break;
  }
}

/** Estima o tempo total de prova para uma sequência de compostos (pista nas condições atuais). */
export function estimateStrategy(s: RaceState, c: Car, stints: Compound[]) {
  const T = s.totalLaps, n = stints.length;
  const share = stints.map((x) => COMPOUNDS[x].life);
  const total = share.reduce((a, b) => a + b, 0);
  const lens = share.map((x) => Math.max(1, Math.round((x / total) * T)));
  lens[n - 1] = Math.max(1, T - lens.slice(0, -1).reduce((a, b) => a + b, 0));
  const pitLoss = (2 * PIT_HALF) / PIT_SPEED - (2 * PIT_HALF) / (s.length / s.baseLap) + s.settings.pitBase;
  let time = pitLoss * (n - 1), lapNo = 0;
  const stops: Car["plan"] = [];
  for (let i = 0; i < n; i++) {
    const rate = (0.75 / (COMPOUNDS[stints[i]].life * Math.max(8, T))) * s.traits.tyreWear * (1 + (80 - c.attrs.tyre) * 0.008);
    for (let l = 0; l < lens[i] && lapNo < T; l++, lapNo++) {
      time += carLapTime(s, { ...c, compound: stints[i], wear: rate * l, temp: COMPOUNDS[stints[i]].temp, noise: 0, dist: lapNo * s.length, status: "out" });
    }
    if (i < n - 1) stops.push({ lap: lapNo, compound: stints[i + 1] });
  }
  return { time, stops, lens };
}
