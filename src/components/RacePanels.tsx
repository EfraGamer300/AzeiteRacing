"use client";
import { useState } from "react";
import { COMPOUNDS, FAILURE_LABEL, type Car, type Compound, type RaceState } from "@/engine/types";
import { fmtTime, forecast, weatherLabel, wetMismatch, wearPenalty } from "@/engine/core";
import { addPenalty, clearTrack, deploySC, deployVSC, disqualify, endSC, endVSC, estimateStrategy, ordered, redFlag, requestBox, resumeRed, retireCar, setMode, shiftStop, yellowFlag } from "@/engine/race";
import { Avatar, Bar, Btn, Tyre } from "./ui";
import { EventLog } from "./Narration";

const COMPS = Object.keys(COMPOUNDS) as Compound[];
const STRATEGIES: { label: string; stints: Compound[] }[] = [
  { label: "1 parada M-H", stints: ["MEDIUM", "HARD"] },
  { label: "1 parada S-H", stints: ["SOFT", "HARD"] },
  { label: "2 paradas S-M-M", stints: ["SOFT", "MEDIUM", "MEDIUM"] },
  { label: "2 paradas S-H-S", stints: ["SOFT", "HARD", "SOFT"] },
  { label: "3 paradas S-M-S-S", stints: ["SOFT", "MEDIUM", "SOFT", "SOFT"] },
];
const level = (v: number) => (v <= 5 ? ["OK", "#22c55e"] : v < 30 ? ["Leve", "#eab308"] : v < 60 ? ["Moderado", "#f97316"] : ["Grave", "#ef4444"]);

export function Tower({ s, selected, onSelect }: { s: RaceState; selected: number | null; onSelect: (id: number) => void }) {
  const [mode, setModeView] = useState<"gap" | "int" | "last" | "best">("int");
  const list = ordered(s);
  const cell = (c: Car) => {
    if (c.dsq) return "DSQ";
    if (c.status === "out") return "DNF";
    if (c.status === "pit") return "BOXES";
    if (mode === "last") return fmtTime(c.lastLap);
    if (mode === "best") return fmtTime(c.bestLap);
    if (c.position === 1) return c.finishTime != null ? "🏁" : "Líder";
    const v = mode === "gap" ? c.gap : c.interval;
    const ref = mode === "gap" ? list[0] : list[list.indexOf(c) - 1];
    const lapsDown = c.finishTime != null && ref.finishTime != null ? ref.lapsDone - c.lapsDone : Math.floor((ref.dist - c.dist) / s.length);
    if (lapsDown >= 1) return `+${lapsDown}V`;
    return `+${v.toFixed(1)}`;
  };
  return (
    <div>
      <div className="mb-2 grid grid-cols-4 gap-1">
        {([["int", "Interv."], ["gap", "Líder"], ["last", "Última"], ["best", "Melhor"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setModeView(k)} className={`rounded py-1 text-[10px] font-bold uppercase ${mode === k ? "bg-white text-black" : "bg-panel2 text-gray-400"}`}>{l}</button>
        ))}
      </div>
      <ol className="space-y-0.5">
        {list.map((c) => (
          <li key={c.id}>
            <button onClick={() => onSelect(c.id)} className={`flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-xs ${selected === c.id ? "bg-white/15" : "hover:bg-panel2"} ${c.status === "out" ? "opacity-45" : ""}`}>
              <b className="w-5 text-right tabular-nums">{c.position}</b>
              <Bar color={c.color} />
              <span className="w-5 text-[10px] text-gray-500">{c.number}</span>
              <span className="min-w-0 flex-1 truncate text-left font-bold">{c.name}</span>
              {s.fastestLap?.driverId === c.id && <span title="Volta mais rápida">🟣</span>}
              {c.penalty > 0 && <span className="text-[10px] font-bold text-amber-400">+{c.penalty}s</span>}
              <span className="w-14 text-right tabular-nums text-gray-300">{cell(c)}</span>
              <Tyre c={c.compound} />
              <span className="w-3 text-[10px] text-gray-500" title="Paradas">{c.pits}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function CarPanel({ s, car, update }: { s: RaceState; car: Car; update: () => void }) {
  const [compare, setCompare] = useState(false);
  const run = (fn: () => void) => () => { fn(); update(); };
  const out = car.status === "out" || s.finished;
  const grip = Math.round(100 - (wearPenalty(car.wear) + wetMismatch(car.compound, s.weather.wetness)) * 600);
  const pre = s.t === 0;
  const results = compare || pre ? STRATEGIES.map((st) => ({ ...st, ...estimateStrategy(s, car, st.stints) })) : [];
  const best = Math.min(...results.map((r) => r.time));
  const applyStrategy = (r: (typeof results)[number]) => {
    car.auto = false;
    if (pre) { car.compound = r.stints[0]; car.used = [r.stints[0]]; car.temp = COMPOUNDS[r.stints[0]].temp - 18; car.plan = r.stops; }
    else car.plan = r.stops.filter((p) => p.lap > car.lapsDone);
    update();
  };
  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center gap-2">
        <Avatar name={car.name} photo={car.photo} color={car.color} />
        <div className="min-w-0">
          <div className="truncate text-sm font-black">#{car.number} {car.name}</div>
          <div className="truncate text-gray-400">{car.teamName} · P{car.position} · largou P{car.grid}</div>
        </div>
      </div>
      {car.status === "out" && <div className="rounded bg-red-950 p-2 font-bold">{car.reason || "Fora da prova"}</div>}
      <div className="grid grid-cols-3 gap-1 text-center">
        {[["Última", fmtTime(car.lastLap)], ["Melhor", fmtTime(car.bestLap)], ["Paradas", car.pits]].map(([l, v]) => (
          <div key={l} className="rounded bg-panel2 p-1.5"><div className="text-[10px] uppercase text-gray-500">{l}</div><b className="tabular-nums">{v}</b></div>
        ))}
      </div>
      <div>
        <div className="mb-1 flex items-center justify-between"><span className="flex items-center gap-1"><Tyre c={car.compound} /> {COMPOUNDS[car.compound].label} · {car.tyreLaps} voltas</span><span>{Math.round(car.temp)}°C · aderência {Math.max(0, grip)}%</span></div>
        <div className="h-2 overflow-hidden rounded bg-panel2"><div className="h-full" style={{ width: `${Math.min(100, car.wear * 100)}%`, background: car.wear > 0.7 ? "#ef4444" : car.wear > 0.45 ? "#eab308" : "#22c55e" }} /></div>
        <div className="text-right text-gray-500">desgaste {Math.min(100, Math.round(car.wear * 100))}%</div>
      </div>
      <div className="grid grid-cols-2 gap-1">
        {([["Asa dianteira", car.damage.wing], ["Suspensão", car.damage.suspension], ["Assoalho", car.damage.floor], ["Motor", car.damage.engine]] as const).map(([l, v]) => (
          <div key={l} className="flex justify-between rounded bg-panel2 px-2 py-1"><span>{l}</span><b style={{ color: level(v)[1] }}>{level(v)[0]}</b></div>
        ))}
      </div>
      {car.failures.length > 0 && <div className="rounded border border-orange-700 p-2 text-orange-300">⚙️ Falhas ativas: {car.failures.map((f) => FAILURE_LABEL[f]).join(", ")}</div>}

      {!out && (
        <>
          <div>
            <div className="mb-1 flex justify-between font-bold uppercase text-gray-500"><span>Ritmo</span>
              <label className="flex items-center gap-1 normal-case"><input type="checkbox" checked={car.auto} onChange={(e) => { car.auto = e.target.checked; update(); }} /> estrategista IA</label>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {([["save", "Preservar pneus"], ["normal", "Normal"], ["push", "Atacar"]] as const).map(([m, l]) => (
                <Btn key={m} small tone={car.mode === m ? "active" : "ghost"} onClick={run(() => setMode(s, car.id, m))}>{l}</Btn>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1 font-bold uppercase text-gray-500">{pre ? "Pneu de largada" : "Chamar aos boxes (próxima passagem)"}</div>
            <div className="flex flex-wrap gap-1">
              {COMPS.map((c) => (
                <Btn key={c} small tone={(pre ? car.compound : car.box) === c ? "active" : "ghost"} onClick={run(() => {
                  if (pre) { car.compound = c; car.used = [c]; car.temp = COMPOUNDS[c].temp - 18; car.auto = false; } else requestBox(s, car.id, c);
                })}>{COMPOUNDS[c].label}</Btn>
              ))}
              {car.box && !pre && <Btn small tone="danger" onClick={run(() => requestBox(s, car.id, null))}>Cancelar box</Btn>}
            </div>
          </div>
          <div>
            <div className="mb-1 font-bold uppercase text-gray-500">Plano de paradas</div>
            {car.plan.filter((p) => p.lap > 0).length ? (
              <ul className="space-y-1">
                {car.plan.map((p, i) => (
                  <li key={i} className="flex items-center gap-2 rounded bg-panel2 px-2 py-1">
                    <span>Volta {p.lap}</span><Tyre c={p.compound} />
                    <span className="ml-auto flex gap-1">
                      <Btn small onClick={run(() => { car.auto = false; p.lap = Math.max(car.lapsDone + 1, p.lap - 2); })}>−2</Btn>
                      <Btn small onClick={run(() => { car.auto = false; p.lap = Math.min(s.totalLaps - 1, p.lap + 2); })}>+2</Btn>
                      <Btn small tone="danger" onClick={run(() => { car.auto = false; car.plan.splice(i, 1); })}>✕</Btn>
                    </span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-gray-500">Nenhuma parada programada.</p>}
            <div className="mt-1 flex flex-wrap gap-1">
              <Btn small onClick={run(() => { car.auto = false; car.plan.push({ lap: Math.min(s.totalLaps - 1, Math.round((car.lapsDone + s.totalLaps) / 2)), compound: "MEDIUM" }); car.plan.sort((a, b) => a.lap - b.lap); })}>+ Parada</Btn>
              {!pre && car.plan[0] && <><Btn small onClick={run(() => { car.auto = false; shiftStop(s, car.id, -3); })}>Antecipar pitstop</Btn><Btn small onClick={run(() => { car.auto = false; shiftStop(s, car.id, 3); })}>Prolongar stint</Btn></>}
              <Btn small onClick={() => setCompare(!compare)}>Comparar estratégias</Btn>
            </div>
          </div>
        </>
      )}
      {!out && results.length > 0 && (
        <table>
          <thead><tr><th>Estratégia</th><th>Paradas na volta</th><th>Δ</th><th /></tr></thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.label}><td>{r.label}</td><td>{r.stops.map((x) => x.lap).join(", ")}</td><td className={r.time === best ? "font-bold text-emerald-400" : ""}>{r.time === best ? "melhor" : `+${(r.time - best).toFixed(1)}s`}</td><td><Btn small onClick={() => applyStrategy(r)}>Usar</Btn></td></tr>
            ))}
          </tbody>
        </table>
      )}
      {!s.finished && !pre && (
        <div className="flex flex-wrap gap-1 border-t border-line pt-2">
          <Btn small onClick={run(() => addPenalty(s, car.id, 5))}>+5s</Btn>
          <Btn small onClick={run(() => addPenalty(s, car.id, 10))}>+10s</Btn>
          <Btn small tone="danger" disabled={car.dsq} onClick={run(() => { if (confirm(`Desclassificar ${car.name}?`)) disqualify(s, car.id); })}>Desclassificar</Btn>
          <Btn small tone="danger" disabled={car.status === "out"} onClick={run(() => { if (confirm(`Retirar ${car.name} da prova?`)) retireCar(s, car, "Recolhido pela equipe"); })}>Abandonar</Btn>
        </div>
      )}
    </div>
  );
}

export function ControlPanel({ s, update }: { s: RaceState; update: () => void }) {
  const run = (fn: () => void) => () => { fn(); update(); };
  const idle = s.finished || s.t === 0;
  const flags: Record<string, string> = { green: "🟢 Verde", yellow: "🟨 Amarela", sc: "🚨 Safety Car", vsc: "⚠️ VSC", red: "🟥 Vermelha", chequered: "🏁 Quadriculada" };
  const retired = s.cars.filter((c) => c.status === "out");
  const penalized = s.events.filter((e) => e.type === "penalty");
  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 text-center">
        {[["Bandeira", flags[s.flag]], ["Safety Car", s.sc ? (s.sc.ending ? "Entrando" : "Na pista") : "Recolhido"], ["VSC", s.flag === "vsc" ? `${Math.max(0, Math.round(s.vscUntil - s.t))}s` : "Inativo"]].map(([l, v]) => (
          <div key={l} className="rounded bg-panel2 p-2"><div className="text-[10px] uppercase text-gray-500">{l}</div><b>{v}</b></div>
        ))}
      </div>
      {s.flag === "red" ? (
        <div className="space-y-1 rounded border border-f1 p-2">
          <p className="font-bold">Corrida suspensa. Reparos e troca de pneus liberados (escolha o composto no painel do piloto).</p>
          <Btn small tone="primary" className="w-full" onClick={run(() => resumeRed(s, "standing"))}>Retomar com largada parada</Btn>
          <Btn small className="w-full" onClick={run(() => resumeRed(s, "sc"))}>Retomar atrás do Safety Car</Btn>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-1">
          <Btn small disabled={idle} onClick={run(() => (s.sc ? endSC(s) : deploySC(s)))}>{s.sc ? "Recolher Safety Car" : "Acionar Safety Car"}</Btn>
          <Btn small disabled={idle || !!s.sc} onClick={run(() => (s.flag === "vsc" ? endVSC(s) : deployVSC(s)))}>{s.flag === "vsc" ? "Encerrar VSC" : "Acionar VSC"}</Btn>
          <Btn small disabled={idle || !!s.sc} onClick={run(() => yellowFlag(s))}>Bandeira amarela</Btn>
          <Btn small tone="danger" disabled={idle} onClick={run(() => redFlag(s))}>Bandeira vermelha</Btn>
          <Btn small className="col-span-2" disabled={idle || s.flag === "green"} onClick={run(() => clearTrack(s))}>Liberar pista</Btn>
        </div>
      )}
      <div>
        <div className="font-bold uppercase text-gray-500">Resumo</div>
        <p>{s.counters.incidents} incidentes · {s.counters.overtakes} ultrapassagens · {s.counters.sc} SC · {s.counters.vsc} VSC · {s.counters.red} vermelhas</p>
      </div>
      <div>
        <div className="font-bold uppercase text-gray-500">Abandonos</div>
        {retired.length ? retired.map((c) => <p key={c.id}><Bar color={c.color} />{c.name} — {c.reason}</p>) : <p className="text-gray-500">Nenhum</p>}
      </div>
      <div>
        <div className="font-bold uppercase text-gray-500">Penalidades</div>
        {penalized.length ? penalized.map((e) => <p key={e.id}>V{e.lap}: {e.text}</p>) : <p className="text-gray-500">Nenhuma</p>}
      </div>
      <div>
        <div className="mb-1 font-bold uppercase text-gray-500">Histórico da narração</div>
        <EventLog events={s.events} />
      </div>
    </div>
  );
}

export function WeatherPanel({ s, update }: { s: { weather: RaceState["weather"]; t: number }; update: () => void }) {
  const w = s.weather, now = weatherLabel(w.rain, w.clouds);
  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center gap-3 rounded bg-panel2 p-3">
        <span className="text-4xl">{now.icon}</span>
        <div><div className="text-base font-black">{now.label}</div><div className="text-gray-400">Água na pista {Math.round(w.wetness * 100)}% · aderência {Math.round(100 - w.wetness * 35)}%</div></div>
      </div>
      <div className="grid grid-cols-3 gap-1 text-center">
        {forecast(w, s.t).map((f) => (
          <div key={f.minutes} className="rounded bg-panel2 p-2"><div className="text-gray-500">+{f.minutes} min</div><div className="text-2xl">{f.icon}</div><div>{f.label}</div></div>
        ))}
      </div>
      <p className="text-gray-500">Pneu indicado agora: <b className="text-white">{w.wetness > 0.66 ? "Chuva" : w.wetness > 0.17 ? "Intermediário" : "Slick"}</b></p>
      <div>
        <div className="mb-1 font-bold uppercase text-gray-500">Controle do clima (administrador)</div>
        <div className="flex flex-wrap gap-1">
          {([["Automático", null], ["Seco", 0], ["Chuva leve", 0.22], ["Moderada", 0.52], ["Intensa", 0.82]] as const).map(([l, v]) => (
            <Btn key={l} small tone={w.override === v ? "active" : "ghost"} onClick={() => { w.override = v; update(); }}>{l}</Btn>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PitTable({ s }: { s: RaceState }) {
  return s.pitStops.length ? (
    <table>
      <thead><tr><th>V</th><th>Piloto</th><th>Pneus</th><th>Parado</th></tr></thead>
      <tbody>
        {[...s.pitStops].reverse().map((p, i) => (
          <tr key={i}><td>{p.lap}</td><td title={p.repairs}>{p.driver}{p.repairs ? " 🔧" : ""}</td><td><span className="flex items-center gap-1"><Tyre c={p.from} />→<Tyre c={p.to} /></span></td><td className={p.error ? "font-bold text-red-400" : ""}>{p.duration.toFixed(1)}s</td></tr>
        ))}
      </tbody>
    </table>
  ) : <p className="text-xs text-gray-500">Nenhuma parada ainda.</p>;
}
