// Utilidades puras do motor: RNG, geometria de pista, clima, pneus e formatação.
import type { Compound, Weather } from "./types";

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** RNG determinístico cujo estado vive no objeto salvo (retomável). */
export function rnd(s: { seed: number }): number {
  s.seed = (s.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const gauss = (s: { seed: number }) => (rnd(s) + rnd(s) + rnd(s) - 1.5) * 1.6;

export interface Track { pts: number[][]; profile: number[]; norm: number; minX: number; minY: number; w: number; h: number; cx: number; cy: number }

const N = 480;
const cache = new Map<string, Track>();

function catmull(p: number[][], sub: number) {
  const out: number[][] = [];
  const n = p.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [p[(i - 1 + n) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
    for (let j = 0; j < sub; j++) {
      const t = j / sub, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t3)));
    }
  }
  return out;
}

/** Suaviza o traçado real, reamostra em pontos equidistantes e calcula o perfil de velocidade pela curvatura. */
export function buildTrack(path: number[][]): Track {
  const key = JSON.stringify(path);
  const hit = cache.get(key);
  if (hit) return hit;
  const dense = catmull(path, 8);
  const cum = [0];
  for (let i = 1; i <= dense.length; i++) {
    const a = dense[i - 1], b = dense[i % dense.length];
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = cum[dense.length] || 1;
  const pts: number[][] = [];
  let j = 0;
  for (let i = 0; i < N; i++) {
    const d = (i / N) * total;
    while (cum[j + 1] < d) j++;
    const a = dense[j], b = dense[(j + 1) % dense.length], f = (d - cum[j]) / (cum[j + 1] - cum[j] || 1);
    pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  const step = total / N;
  let v = pts.map((_, i) => {
    const a = pts[(i - 3 + N) % N], b = pts[i], c = pts[(i + 3) % N];
    let ang = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
    ang = Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang)));
    const radius = (3 * step) / Math.max(ang, 0.001);
    return clamp(Math.sqrt(radius / 220), 0.27, 1);
  });
  // zonas de frenagem e tração
  for (let k = 0; k < 2; k++) {
    for (let i = N - 1; i >= 0; i--) v[i] = Math.min(v[i], v[(i + 1) % N] + 0.04);
    for (let i = 0; i < N; i++) v[i] = Math.min(v[i], v[(i - 1 + N) % N] + 0.028);
  }
  v = v.map((x, i) => (v[(i - 1 + N) % N] + x * 2 + v[(i + 1) % N]) / 4);
  const norm = v.reduce((s, x) => s + 1 / x, 0) / N;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(...xs) - minX, h = Math.max(...ys) - minY;
  const track = { pts, profile: v, norm, minX, minY, w, h, cx: minX + w / 2, cy: minY + h / 2 };
  cache.set(key, track);
  return track;
}

/** Posição (e normal) numa fração 0..1 da volta. */
export function pointAt(tr: Track, frac: number) {
  const f = (((frac % 1) + 1) % 1) * N, i = Math.floor(f) % N, k = f - Math.floor(f);
  const a = tr.pts[i], b = tr.pts[(i + 1) % N];
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  return { x: a[0] + dx * k, y: a[1] + dy * k, nx: -dy / len, ny: dx / len };
}
export function profileAt(tr: Track, frac: number) {
  return tr.profile[Math.floor((((frac % 1) + 1) % 1) * N) % N];
}

// ---------- Clima ----------
export type InitialWeather = "sunny" | "cloudy" | "light" | "moderate" | "heavy" | "random";
export const INITIAL_WEATHER: Record<InitialWeather, string> = {
  random: "Aleatório (pelo circuito)", sunny: "Ensolarado", cloudy: "Nublado", light: "Chuva leve", moderate: "Chuva moderada", heavy: "Chuva intensa",
};

export function createWeather(s: { seed: number }, init: InitialWeather, rainChance: number, duration: number, changeRate: number): Weather {
  let rain = { sunny: 0, cloudy: 0, light: 0.22, moderate: 0.5, heavy: 0.85, random: 0 }[init];
  let clouds = init === "sunny" ? 0.1 : init === "cloudy" ? 0.7 : rain > 0 ? 0.9 : rnd(s) * 0.8;
  if (init === "random" && rnd(s) < rainChance * 0.25) { rain = 0.15 + rnd(s) * 0.55; clouds = 0.9; }
  const timeline = [{ at: 0, rain, clouds }];
  const step = Math.max(240, duration / 8);
  for (let at = step * (0.6 + rnd(s) * 0.6); at < duration * 2.5; at += step * (0.7 + rnd(s) * 0.7)) {
    if (rain > 0) {
      if (rnd(s) < 0.28 * changeRate) rain = 0;
      else if (rnd(s) < 0.6 * changeRate) rain = clamp(rain + (rnd(s) - 0.5) * 0.55, 0.1, 1);
    } else if (rnd(s) < rainChance * 0.2 * changeRate * (clouds > 0.5 ? 1.5 : 0.6)) rain = 0.12 + rnd(s) * 0.55;
    clouds = rain > 0 ? 0.9 : clamp(clouds + (rnd(s) - 0.5) * 0.6, 0, 1);
    timeline.push({ at, rain, clouds });
  }
  const r0 = timeline[0].rain;
  return { rain: r0, wetness: clamp(r0 * 1.05, 0, 1), clouds: timeline[0].clouds, timeline, override: null };
}

export function weatherTarget(w: Weather, t: number) {
  let cur = w.timeline[0];
  for (const seg of w.timeline) if (seg.at <= t) cur = seg;
  return { rain: w.override ?? cur.rain, clouds: w.override != null ? (w.override > 0 ? 0.95 : 0.3) : cur.clouds };
}

export function stepWeather(w: Weather, t: number, dt: number) {
  const tg = weatherTarget(w, t);
  w.rain += clamp(tg.rain - w.rain, -0.004 * dt, 0.004 * dt);
  w.clouds += clamp(tg.clouds - w.clouds, -0.004 * dt, 0.004 * dt);
  if (w.rain > 0.02) {
    const goal = clamp(w.rain * 1.05, 0, 1);
    w.wetness += clamp(goal - w.wetness, -0.0007 * dt, (0.0012 + 0.004 * w.rain) * dt);
  } else w.wetness = Math.max(0, w.wetness - 0.0011 * (1.3 - w.clouds * 0.6) * dt);
}

export function weatherLabel(rain: number, clouds: number) {
  if (rain > 0.66) return { label: "Chuva intensa", icon: "⛈️" };
  if (rain > 0.33) return { label: "Chuva moderada", icon: "🌧️" };
  if (rain > 0.02) return { label: "Chuva leve", icon: "🌦️" };
  if (clouds > 0.45) return { label: "Nublado", icon: "☁️" };
  return { label: "Ensolarado", icon: "☀️" };
}

export function forecast(w: Weather, t: number) {
  return [5, 10, 20].map((m) => {
    const tg = weatherTarget(w, t + m * 60);
    return { minutes: m, rain: tg.rain, ...weatherLabel(tg.rain, tg.clouds) };
  });
}

// ---------- Pneus ----------
export const isSlick = (c: Compound) => c === "SOFT" || c === "MEDIUM" || c === "HARD";

/** Penalidade (fração do tempo de volta) por usar o composto com determinada água na pista. */
export function wetMismatch(c: Compound, w: number) {
  if (isSlick(c)) return w < 0.08 ? 0 : (w - 0.08) * 0.35;
  if (c === "INTER") return w < 0.35 ? (0.35 - w) * 0.13 + 0.005 : w < 0.6 ? 0.005 : 0.005 + (w - 0.6) * 0.2;
  return w < 0.7 ? (0.7 - w) * 0.12 + 0.008 : 0.008;
}
export const idealClass = (w: number): "SLICK" | "INTER" | "WET" => (w > 0.66 ? "WET" : w > 0.17 ? "INTER" : "SLICK");
export const wearPenalty = (wear: number) => wear * 0.018 + (wear > 0.7 ? (wear - 0.7) * 0.14 : 0);

export function fmtTime(s: number | null | undefined) {
  if (s == null || !isFinite(s)) return "—";
  const m = Math.floor(s / 60), r = s - m * 60;
  return m > 0 ? `${m}:${r.toFixed(3).padStart(6, "0")}` : r.toFixed(3);
}
export function fmtClock(s: number) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  return `${h ? h + ":" : ""}${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export const refLap = (lengthKm: number, recordMs: number) => (recordMs > 0 ? (recordMs / 1000) * 1.015 : (lengthKm * 1000) / 60);
