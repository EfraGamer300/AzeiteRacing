// Motor de treinos livres e classificação (Q1/Q2/Q3 e Sprint Qualifying).
import { COMPOUNDS, type CircuitData, type Compound, type Entrant, type GameEvent, type ResultRow, type SessionType, type SimSettings, type Traits, type Weather } from "./types";
import { clamp, createWeather, fmtTime, gauss, idealClass, isSlick, refLap, rnd, stepWeather, wetMismatch, type InitialWeather } from "./core";
import { emit } from "./narration";

export interface QCar extends Entrant {
  phase: "garage" | "out" | "flying" | "in" | "stopped";
  progress: number; lapTime: number; speed: number; compound: Compound; forced: Compound | null;
  runs: number[]; flyLeft: number; times: (number | null)[]; bestSegAt: number[]; best: number | null; laps: number;
  eliminated: number; finalPos: number; setup: number; used: Compound[]; broken: boolean;
}
export interface QualiState {
  kind: "quali"; type: SessionType; seed: number; t: number; totalLaps: number; leaderLap: number; length: number; baseLap: number; traits: Traits; settings: SimSettings;
  weather: Weather; flag: "green" | "red" | "chequered"; redUntil: number;
  segments: number[]; segment: number; clock: number; cars: QCar[];
  events: GameEvent[]; nextEventId: number; variants: Record<string, number>; finished: boolean; started: boolean;
}

export const isPractice = (t: SessionType) => t === "FP1" || t === "FP2" || t === "FP3";
export const segmentName = (s: QualiState) => (isPractice(s.type) ? s.type : `${s.type === "SQ" ? "SQ" : "Q"}${s.segment + 1}`);

function planRuns(s: QualiState, c: QCar) {
  const d = s.segments[s.segment];
  if (isPractice(s.type)) c.runs = [0.02 + rnd(s) * 0.15, 0.3 + rnd(s) * 0.15, 0.55 + rnd(s) * 0.15, 0.76 + rnd(s) * 0.08].map((f) => f * d);
  else {
    const first = Math.max(5, rnd(s) * d * 0.22);
    const second = Math.max(first + s.baseLap * 3.8, d - s.baseLap * (2.7 + rnd(s) * 1.4));
    c.runs = [first, Math.min(second, d - s.baseLap * 1.6)];
  }
}

export function createQuali(inp: { type: SessionType; circuit: CircuitData; entrants: Entrant[]; settings: SimSettings; weather: InitialWeather; setup: Record<number, number>; seed: number }): QualiState {
  const baseLap = refLap(inp.circuit.lengthKm, inp.circuit.lapRecordMs) * 0.985;
  const segments = isPractice(inp.type) ? [3600] : inp.type === "SQ" ? [720, 600, 480] : [1080, 900, 720];
  const sb = { seed: inp.seed };
  const weather = createWeather(sb, inp.weather, inp.circuit.traits.rainChance, segments.reduce((a, b) => a + b, 0), inp.settings.weatherChange);
  const s: QualiState = {
    kind: "quali", type: inp.type, seed: sb.seed, t: 0, totalLaps: 1, leaderLap: 0, length: inp.circuit.lengthKm * 1000, baseLap, traits: inp.circuit.traits, settings: inp.settings,
    weather, flag: "green", redUntil: 0, segments, segment: 0, clock: segments[0], cars: [], events: [], nextEventId: 1, variants: {}, finished: false, started: false,
  };
  s.cars = inp.entrants.map((e) => ({
    ...e, phase: "garage", progress: 0, lapTime: baseLap, speed: 0, compound: "SOFT", forced: null, runs: [], flyLeft: 0,
    times: segments.map(() => null), bestSegAt: segments.map(() => 0), best: null, laps: 0, eliminated: 0, finalPos: 0, setup: inp.setup[e.id] ?? 0, used: [], broken: false,
  }));
  for (const c of s.cars) planRuns(s, c);
  return s;
}

export function qualiOrder(s: QualiState): QCar[] {
  const seg = s.segment;
  return [...s.cars].sort((a, b) => {
    if (a.eliminated || b.eliminated) {
      if (!a.eliminated) return -1;
      if (!b.eliminated) return 1;
      return a.finalPos - b.finalPos;
    }
    return (a.times[seg] ?? 1e9) - (b.times[seg] ?? 1e9) || a.bestSegAt[seg] - b.bestSegAt[seg] || (a.times[seg - 1] ?? 1e9) - (b.times[seg - 1] ?? 1e9) || a.number - b.number;
  });
}

/** Quantos são eliminados ao fim de cada parte, para qualquer tamanho de grid. */
export function eliminationCount(total: number, segment: number) {
  const extra = Math.max(0, total - 10);
  return segment === 0 ? Math.ceil(extra / 2) : segment === 1 ? Math.floor(extra / 2) : 0;
}

function flyingTime(s: QualiState, c: QCar) {
  const a = c.attrs, p = c.perf, pw = s.traits.power, w = s.weather.wetness;
  const skill = a.quali * 0.6 + a.overall * 0.25 + a.control * 0.15;
  const car = (p.power * pw + p.aero * (1 - pw) * 0.7 + p.chassis * (0.3 + (1 - pw) * 0.3)) / (pw + (1 - pw) + 0.3);
  const total = s.segments.reduce((x, y) => x + y, 0);
  const evolution = 0.008 * clamp(s.t / total, 0, 1);
  let f = 1 + (85 - skill) * 0.00085 + (85 - car) * 0.0012 - c.setup * 0.0045 - evolution;
  f += COMPOUNDS[c.compound].pace + wetMismatch(c.compound, w) + w * 0.085 + w * Math.max(-10, 85 - a.wet) * 0.0008;
  f += gauss(s) * (0.0012 + (100 - a.consistency) * 0.00009) * (1 + w);
  if (isPractice(s.type)) f += 0.006 + rnd(s) * 0.008;
  return s.baseLap * f;
}

function chooseCompound(s: QualiState, c: QCar): Compound {
  if (c.forced) return c.forced;
  const ic = idealClass(s.weather.wetness);
  if (ic !== "SLICK") return ic;
  if (isPractice(s.type)) return (["SOFT", "MEDIUM", "HARD", "SOFT"] as Compound[])[Math.floor(rnd(s) * 4)];
  return s.type === "SQ" && s.segment < 2 ? "MEDIUM" : "SOFT";
}

export function sendOut(s: QualiState, id: number) {
  const c = s.cars.find((x) => x.id === id);
  if (!c || c.phase !== "garage" || c.eliminated || c.broken || s.clock <= 0 || s.flag !== "green") return;
  c.compound = chooseCompound(s, c);
  if (!c.used.includes(c.compound)) c.used.push(c.compound);
  c.phase = "out"; c.progress = 0; c.lapTime = s.baseLap * 1.32;
  c.flyLeft = isPractice(s.type) ? 3 + Math.floor(rnd(s) * 4) : 1;
}

export function stepQuali(s: QualiState, dt = 0.25) {
  if (s.finished) return;
  if (!s.started) { s.started = true; emit(s, "qStart", undefined, undefined, segmentName(s)); }
  s.t += dt;
  const before = s.weather.rain;
  stepWeather(s.weather, s.t, dt);
  if (before <= 0.03 && s.weather.rain > 0.03) emit(s, "rainStart");
  if (before <= 0.34 && s.weather.rain > 0.34) emit(s, "rainUp");
  if (before > 0.03 && s.weather.rain <= 0.03) emit(s, "rainStop");
  if (s.flag === "red") {
    if (s.t >= s.redUntil) { s.flag = "green"; emit(s, "qResume"); }
    return;
  }
  s.clock = Math.max(0, s.clock - dt);
  const elapsed = s.segments[s.segment] - s.clock;

  for (const c of s.cars) {
    if (c.eliminated || c.broken) continue;
    if (c.phase === "garage") {
      c.speed = 0;
      if (s.clock > 0 && c.runs.length && elapsed >= c.runs[0]) { c.runs.shift(); sendOut(s, c.id); }
      continue;
    }
    c.speed = s.length / c.lapTime;
    c.progress += dt / c.lapTime;
    if (c.progress < 1) continue;
    const over = c.progress - 1;
    c.progress = over;
    c.laps++;
    if (c.phase === "out") {
      if (s.clock <= 0) { c.phase = "in"; c.lapTime = s.baseLap * 1.3; }
      else { c.phase = "flying"; c.lapTime = flyingTime(s, c); }
    } else if (c.phase === "flying") {
      const err = 0.014 * s.settings.incidentRate * (1 + Math.max(0, 85 - c.attrs.consistency) * 0.04) * (1 + s.weather.wetness * 1.8 + wetMismatch(c.compound, s.weather.wetness) * 20) * (isPractice(s.type) ? 0.5 : 1);
      if (rnd(s) < err) {
        if (rnd(s) < 0.12) {
          c.broken = !isPractice(s.type); c.phase = "stopped"; c.speed = 0; s.flag = "red"; s.redUntil = s.t + 90;
          emit(s, "qCrash", c);
          for (const o of s.cars) if (o !== c && o.phase !== "garage") { o.phase = "garage"; o.progress = 0; if (s.clock > s.baseLap * 2.6) o.runs.unshift(0); }
          if (!c.broken) { c.phase = "garage"; c.runs = []; }
          return;
        }
        emit(s, "qSpin", c);
      } else setTime(s, c, c.lapTime);
      c.flyLeft--;
      if (c.flyLeft > 0 && s.clock > 0) c.lapTime = flyingTime(s, c);
      else { c.phase = "in"; c.lapTime = s.baseLap * 1.3; }
    } else if (c.phase === "in") { c.phase = "garage"; c.progress = 0; }
  }

  if (s.clock <= 0 && !s.cars.some((c) => !c.eliminated && !c.broken && c.phase === "flying")) endSegment(s);
}

function setTime(s: QualiState, c: QCar, time: number) {
  const seg = s.segment;
  if (c.best == null || time < c.best) c.best = time;
  if (c.times[seg] != null && time >= c.times[seg]!) return;
  c.times[seg] = time; c.bestSegAt[seg] = s.t;
  if (qualiOrder(s)[0] === c) emit(s, "qTop", c, undefined, fmtTime(time));
  else emit(s, "qImprove", c, undefined, fmtTime(time));
}

function endSegment(s: QualiState) {
  const order = qualiOrder(s);
  const alive = order.filter((c) => !c.eliminated);
  const last = s.segment === s.segments.length - 1;
  if (!last) {
    const n = eliminationCount(s.cars.length, s.segment);
    if (n > 0) {
      emit(s, "qElim", undefined, undefined, segmentName(s));
      alive.slice(alive.length - n).forEach((c, i) => {
        c.eliminated = s.segment + 1; c.finalPos = alive.length - n + i + 1; c.phase = "garage";
        emit(s, "qOut", c, undefined, String(c.finalPos));
      });
    }
    s.segment++; s.clock = s.segments[s.segment];
    for (const c of s.cars) if (!c.eliminated) { c.phase = "garage"; c.progress = 0; planRuns(s, c); }
    emit(s, "qStart", undefined, undefined, segmentName(s));
    return;
  }
  alive.forEach((c, i) => (c.finalPos = i + 1));
  s.finished = true; s.flag = "chequered";
  for (const c of s.cars) { c.phase = "garage"; c.speed = 0; }
  const p1 = alive[0];
  if (p1) emit(s, s.type === "Q" || s.type === "SQ" ? "qPole" : "qEnd", p1, undefined, fmtTime(p1.times[s.segment] ?? p1.best));
}

export function qualiResults(s: QualiState): ResultRow[] {
  const order = s.finished ? [...s.cars].sort((a, b) => a.finalPos - b.finalPos) : qualiOrder(s);
  const leadTime = order[0]?.times[s.segment] ?? null;
  return order.map((c, i) => {
    const seg = c.eliminated ? c.eliminated - 1 : s.segment;
    const time = c.times[seg];
    return {
      pos: i + 1, grid: 0, driverId: c.id, driverName: c.name, number: c.number, teamId: c.teamId, teamName: c.teamName, color: c.color, laps: c.laps,
      time, gap: i === 0 || time == null || leadTime == null ? "" : `+${Math.max(0, time - leadTime).toFixed(3)}`, bestLap: c.best,
      status: "FIN", reason: c.broken ? "Acidente" : "", penalty: 0, pits: 0, stints: c.used.filter((x) => isSlick(x) || x === "INTER" || x === "WET"),
      q1: c.times[0], q2: c.times[1] ?? null, q3: c.times[2] ?? null,
    };
  });
}
