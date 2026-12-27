export type Compound = "SOFT" | "MEDIUM" | "HARD" | "INTER" | "WET";
export type Mode = "save" | "normal" | "push";
export type SessionType = "FP1" | "FP2" | "FP3" | "SQ" | "SPRINT" | "Q" | "RACE";

export interface Attrs {
  overall: number; quali: number; race: number; consistency: number; wet: number;
  tyre: number; experience: number; overtaking: number; control: number;
}
export interface CarPerf { power: number; aero: number; chassis: number; reliability: number }
export interface Traits { overtaking: number; tyreWear: number; rainChance: number; safetyCar: number; power: number }

export interface CircuitData {
  key?: string; name: string; country: string; flag: string; lengthKm: number; corners: number; laps: number;
  lapRecordMs: number; lapRecordHolder: string; path: number[][]; traits: Traits; description: string;
}

export interface SimSettings {
  pointsRace: number[]; pointsSprint: number[]; fastestLapPoint: number;
  maxCars: number; incidentRate: number; collisionRate: number; punctureRate: number;
  failures: Record<FailureKind, number>;
  scFrequency: number; vscSeconds: number; autoRedFlag: boolean; twoCompoundRule: boolean;
  pitBase: number; pitErrorProb: number; repairTime: number; narrationSeconds: number;
  weatherChange: number;
}

export type FailureKind = "engine" | "gearbox" | "cooling" | "brakes" | "hydraulics" | "electrical";

export interface Entrant {
  id: number; name: string; code: string; number: number; photo: string;
  teamId: number; teamName: string; color: string; color2: string;
  attrs: Attrs; perf: CarPerf; pitEfficiency: number;
}

export interface Weather {
  rain: number; wetness: number; clouds: number;
  timeline: { at: number; rain: number; clouds: number }[];
  override: number | null;
}

export interface GameEvent {
  id: number; t: number; lap: number; priority: 0 | 1 | 2 | 3; type: string; icon: string;
  title: string; text: string; drivers: string[]; team: string; color: string;
}

export interface Damage { wing: number; suspension: number; floor: number; engine: number }

export interface PitStopRecord {
  driverId: number; driver: string; team: string; lap: number; duration: number; laneTime: number;
  from: Compound; to: Compound; error: boolean; repairs: string;
}

export interface Car extends Entrant {
  grid: number; dist: number; speed: number; lapsDone: number; position: number;
  status: "running" | "pit" | "out" | "finished";
  compound: Compound; wear: number; temp: number; tyreLaps: number; used: Compound[];
  mode: Mode; auto: boolean;
  plan: { lap: number; compound: Compound }[];
  box: Compound | null;
  pit: { progress: number; stop: number; done: boolean; entered: number } | null;
  damage: Damage; failures: FailureKind[];
  cooldown: number; passTarget: number | null; delay: number; off: number;
  lapStart: number; lastLap: number | null; bestLap: number | null; noise: number; lapNeutral: boolean;
  splits: [number, number][];
  gap: number; interval: number; finishTime: number | null;
  penalty: number; dsq: boolean; reason: string; pits: number; setup: number;
}

export type Flag = "green" | "yellow" | "sc" | "vsc" | "red" | "chequered";

export interface RaceState {
  kind: "race"; type: "RACE" | "SPRINT"; seed: number; t: number; totalLaps: number;
  length: number; baseLap: number; traits: Traits; settings: SimSettings;
  weather: Weather; flag: Flag; cars: Car[];
  sc: { dist: number; minDist: number; ending: boolean } | null;
  vscUntil: number; yellow: { s: number; until: number } | null;
  events: GameEvent[]; nextEventId: number; variants: Record<string, number>;
  pitStops: PitStopRecord[]; fastestLap: { driverId: number; driver: string; time: number; lap: number } | null;
  counters: { sc: number; vsc: number; red: number; incidents: number; overtakes: number };
  leaderLap: number; restartAt: number; started: boolean; finished: boolean; chequeredAt: number; wasWet: boolean;
}

export interface ResultRow {
  pos: number; grid: number; driverId: number; driverName: string; number: number;
  teamId: number; teamName: string; color: string; laps: number; time: number | null; gap: string;
  bestLap: number | null; status: "FIN" | "DNF" | "DSQ"; reason: string; penalty: number;
  pits: number; stints: Compound[]; q1?: number | null; q2?: number | null; q3?: number | null;
}

export interface SessionStats {
  pitStops?: PitStopRecord[];
  fastestLap?: RaceState["fastestLap"];
  counters?: RaceState["counters"];
  incidents?: { lap: number; text: string; drivers: string[]; type: string }[];
}

export const COMPOUNDS: Record<Compound, { label: string; short: string; color: string; pace: number; life: number; temp: number; desc: string }> = {
  SOFT: { label: "Macio", short: "S", color: "#ff3b3b", pace: 0, life: 0.32, temp: 100, desc: "Mais rápido, desgasta cedo" },
  MEDIUM: { label: "Médio", short: "M", color: "#ffd23f", pace: 0.006, life: 0.5, temp: 105, desc: "Equilíbrio entre ritmo e duração" },
  HARD: { label: "Duro", short: "H", color: "#e8e8e8", pace: 0.011, life: 0.75, temp: 110, desc: "Mais lento, muito durável" },
  INTER: { label: "Intermediário", short: "I", color: "#3ecf5a", pace: 0, life: 0.5, temp: 75, desc: "Pista úmida ou chuva leve" },
  WET: { label: "Chuva", short: "W", color: "#3b82ff", pace: 0, life: 0.65, temp: 60, desc: "Chuva intensa" },
};

export const FAILURE_LABEL: Record<FailureKind, string> = {
  engine: "motor", gearbox: "transmissão", cooling: "superaquecimento", brakes: "freios", hydraulics: "hidráulica", electrical: "elétrica",
};

export const DEFAULT_SETTINGS: SimSettings = {
  pointsRace: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], pointsSprint: [8, 7, 6, 5, 4, 3, 2, 1], fastestLapPoint: 0,
  maxCars: 0, incidentRate: 1, collisionRate: 1, punctureRate: 1,
  failures: { engine: 0.022, gearbox: 0.012, cooling: 0.015, brakes: 0.01, hydraulics: 0.01, electrical: 0.01 },
  scFrequency: 1, vscSeconds: 80, autoRedFlag: true, twoCompoundRule: true,
  pitBase: 2.3, pitErrorProb: 0.06, repairTime: 7, narrationSeconds: 5, weatherChange: 1,
};
