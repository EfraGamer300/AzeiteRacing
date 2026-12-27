"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "./Shell";
import { useSimLoop, SPEEDS } from "./useSimLoop";
import RaceCanvas, { type Scene } from "./RaceCanvas";
import Narration, { EventLog } from "./Narration";
import { CarPanel, ControlPanel, PitTable, Tower, WeatherPanel } from "./RacePanels";
import { Avatar, Bar, Btn, Card, Empty, Tyre } from "./ui";
import { advanceToNextEvent, classification, createRace, DT, ordered, raceStats, step, trackCache } from "@/engine/race";
import { createQuali, eliminationCount, isPractice, qualiOrder, qualiResults, segmentName, sendOut, stepQuali, type QualiState } from "@/engine/qualifying";
import { buildTrack, fmtClock, fmtTime, weatherLabel, type InitialWeather } from "@/engine/core";
import { COMPOUNDS, type Compound, type Entrant, type RaceState, type SessionType } from "@/engine/types";
import { entrants, findSession, SESSION_LABEL, setupFromPractice, type Circuit, type GameData, type Round } from "@/lib/game";

type State = RaceState | QualiState;

function freshState(data: GameData, round: Round, type: SessionType, circuit: Circuit): State | null {
  let list: Entrant[] = entrants(data);
  if (list.length < 2) return null;
  const seed = Math.floor(Math.random() * 2 ** 31); // semente da sessão; a simulação é determinística a partir dela
  const setup = setupFromPractice(data, round.id);
  const weather = round.weather as InitialWeather;
  if (type === "RACE" || type === "SPRINT") {
    const quali = findSession(data, round.id, type === "RACE" ? "Q" : "SQ")?.results ?? [];
    const pos = (id: number) => quali.find((r) => r.driverId === id)?.pos ?? 999;
    list = [...list].sort((a, b) => pos(a.id) - pos(b.id));
    const s = createRace({ type, circuit, laps: type === "RACE" ? round.laps : round.sprintLaps, entrants: list, settings: data.settings, weather, setup, seed });
    trackCache.set(s, circuit.path);
    return s;
  }
  return createQuali({ type, circuit, entrants: list, settings: data.settings, weather, setup, seed });
}

export default function LiveSession({ round, type, circuit }: { round: Round; type: SessionType; circuit: Circuit }) {
  const { data, refresh, notify } = useGame();
  const ref = useRef<State | null>(null);
  const [ready, setReady] = useState(false);
  const [, setVersion] = useState(0);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [selected, setSelected] = useState<number | null>(null);
  const [tab, setTab] = useState("Piloto");
  const [labels, setLabels] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saveState, setSaveState] = useState("");
  const saver = useRef({ last: 0, pending: Promise.resolve() as Promise<unknown>, done: false, stopped: false });
  const track = buildTrack(circuit.path);
  const update = () => setVersion((v) => v + 1);

  const save = useCallback((final = false) => {
    const s = ref.current;
    const sv = saver.current;
    if (!s || sv.done || sv.stopped || s.t === 0) return sv.pending;
    sv.last = Date.now();
    if (final) sv.done = true;
    const body = JSON.stringify({
      roundId: round.id, type, status: final ? "done" : "live", state: final ? null : s,
      results: final ? (s.kind === "race" ? classification(s) : qualiResults(s)) : null,
      events: s.events, stats: s.kind === "race" ? raceStats(s) : {},
    });
    sv.pending = sv.pending.then(async () => {
      const r = await fetch("/api/session", { method: "PUT", headers: { "content-type": "application/json" }, body });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        if (final) sv.done = false;
        setSaveState(`Erro ao salvar: ${j.error ?? r.status}`);
        return;
      }
      setSaveState(final ? "Resultado salvo" : "Salvo automaticamente");
      if (final) { await refresh(); notify("Sessão concluída! Resultados e campeonatos atualizados."); }
    }).catch(() => { if (final) sv.done = false; setSaveState("Sem conexão: tentaremos salvar novamente"); });
    return sv.pending;
  }, [round.id, type, refresh, notify]);

  // carrega sessão salva ou cria uma nova
  const load = useRef({ data, round, circuit });
  useEffect(() => { load.current = { data, round, circuit }; });
  useEffect(() => {
    let alive = true;
    const { round, circuit } = load.current;
    const sv = saver.current;
    sv.done = false; sv.stopped = false;
    (async () => {
      const row = await fetch(`/api/session?roundId=${round.id}&type=${type}`, { cache: "no-store" }).then((r) => r.json()).catch(() => null);
      if (!alive) return;
      if (row?.status === "live" && row.state) {
        const s = row.state as State;
        if (s.kind === "race") trackCache.set(s, circuit.path);
        ref.current = s;
      } else ref.current = freshState(load.current.data, round, type, circuit);
      setReady(true);
    })();
    return () => { alive = false; void save(); };
  }, [round.id, type, save]);

  const after = () => {
    const s = ref.current!;
    if (s.finished) { setRunning(false); void save(true); }
    else if (Date.now() - saver.current.last > 4000) void save();
    update();
  };
  const tick = () => {
    const s = ref.current;
    if (!s || s.finished) return;
    if (s.kind === "race") step(s); else stepQuali(s);
  };
  useSimLoop(running && ready, speed, ref.current?.kind === "quali" ? 0.25 : DT, tick, after);

  useEffect(() => {
    const h = () => { if (document.visibilityState === "hidden") void save(); };
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, [save]);

  if (!ready) return <Empty>Preparando a sessão…</Empty>;
  const s = ref.current;
  if (!s) return <Empty>São necessários pelo menos 2 pilotos titulares em equipes para iniciar uma sessão. Cadastre em Equipes e Pilotos.</Empty>;

  const nextEventJump = () => {
    if (s.kind === "race") advanceToNextEvent(s);
    else {
      const from = s.nextEventId;
      for (let i = 0; i < 40000 && !s.finished; i++) { stepQuali(s); if (s.events.some((e) => e.id >= from && e.priority >= 1)) break; }
    }
    after();
  };
  const simulateAll = async () => {
    setRunning(false); setBusy(true);
    while (!s.finished && !(s.kind === "race" && s.flag === "red") && !saver.current.stopped) {
      for (let i = 0; i < 2500 && !s.finished; i++) { tick(); if (s.kind === "race" && s.flag === "red") break; }
      update();
      await new Promise((r) => setTimeout(r, 0));
    }
    setBusy(false);
    after();
  };
  const restart = async () => {
    if (!confirm("Reiniciar esta sessão? Todo o andamento atual será perdido.")) return;
    setRunning(false); saver.current.stopped = true; setReady(false);
    await saver.current.pending;
    await fetch("/api/action", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "session.reset", roundId: round.id, type }) });
    ref.current = freshState(data, round, type, circuit);
    saver.current.stopped = false; saver.current.done = false; setSaveState(""); setReady(true);
  };

  const scene = (): Scene | null => {
    const st = ref.current;
    if (!st) return null;
    const L = st.length;
    const base = { rain: st.weather.rain, wetness: st.weather.wetness, flag: st.flag, length: L };
    if (st.kind === "race") {
      return {
        ...base,
        sc: st.sc ? ((st.sc.dist / L) % 1) : null,
        yellow: st.yellow ? st.yellow.s / L : null,
        dots: st.cars.filter((c) => c.status !== "out" && !(c.finishTime != null && st.finished)).map((c) => {
          const boxed = st.flag === "red";
          return {
            id: c.id, number: c.number, color: c.color, color2: c.color2, position: c.position, label: c.code,
            frac: boxed ? (200 - c.position * 17) / L : c.dist / L,
            lane: boxed || c.status === "pit" ? 99 : c.passTarget != null ? 9 : c.interval < 0.4 ? (c.position % 2 ? 3 : -3) : 0,
            warn: c.damage.wing + c.damage.suspension + c.damage.engine > 10 || c.failures.length > 0 || c.off > 0,
          };
        }),
      };
    }
    const order = qualiOrder(st);
    return {
      ...base, sc: null, yellow: null,
      dots: st.cars.filter((c) => c.phase !== "garage").map((c) => ({ id: c.id, number: c.number, color: c.color, color2: c.color2, label: c.code, position: order.indexOf(c) + 1, frac: c.progress, lane: c.phase === "flying" ? 0 : 5, warn: c.phase === "stopped" })),
    };
  };

  const weather = weatherLabel(s.weather.rain, s.weather.clouds);
  const flagStyle: Record<string, [string, string]> = { green: ["BANDEIRA VERDE", "bg-emerald-600"], yellow: ["AMARELA", "bg-yellow-400 text-black"], sc: ["SAFETY CAR", "bg-amber-500 text-black"], vsc: ["VIRTUAL SC", "bg-amber-400 text-black"], red: ["BANDEIRA VERMELHA", "bg-f1"], chequered: ["QUADRICULADA", "bg-white text-black"] };
  const race = s.kind === "race" ? s : null;
  const sel = s.cars.find((c) => c.id === selected)?.id ?? (race ? ordered(race)[0].id : s.cars[0].id);
  const selCar = race?.cars.find((c) => c.id === sel);
  const notStarted = s.t === 0;

  const moveGrid = (i: number, dir: number) => {
    if (!race || !race.cars[i + dir]) return;
    [race.cars[i], race.cars[i + dir]] = [race.cars[i + dir], race.cars[i]];
    race.cars.forEach((c, k) => { c.grid = k + 1; c.position = k + 1; c.dist = -8 - k * 8; });
    update();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-panel p-3">
        <span className={`rounded px-2 py-1 text-xs font-black ${flagStyle[s.flag][1]}`}>{notStarted ? "PRÉ-SESSÃO" : flagStyle[s.flag][0]}</span>
        <span className="text-lg font-black uppercase italic">{race ? `Volta ${Math.min(race.totalLaps, race.leaderLap + 1)}/${race.totalLaps}` : `${segmentName(s as QualiState)} · ${fmtClock((s as QualiState).clock)}`}</span>
        <span className="text-sm tabular-nums text-gray-400">⏱ {fmtClock(s.t)}</span>
        <span className="text-sm">{weather.icon} {weather.label}</span>
        {race?.fastestLap && <span className="text-xs text-purple-300">🟣 {race.fastestLap.driver} {fmtTime(race.fastestLap.time)}</span>}
        <div className="ml-auto flex flex-wrap items-center gap-1">
          <Btn small tone="primary" disabled={s.finished || busy} onClick={() => { if (running) { setRunning(false); void save(); } else setRunning(true); }}>
            {running ? "⏸ Pausar" : notStarted ? (race ? "🚦 Largar" : "▶ Iniciar sessão") : "▶ Continuar"}
          </Btn>
          {SPEEDS.map((v) => <Btn key={v} small tone={speed === v ? "active" : "ghost"} onClick={() => setSpeed(v)}>{v}x</Btn>)}
          <Btn small disabled={s.finished || busy} onClick={nextEventJump}>⏭ Próximo evento</Btn>
          <Btn small disabled={s.finished || busy} onClick={simulateAll}>{busy ? "Simulando…" : "⏩ Simular até o fim"}</Btn>
          <Btn small tone="danger" disabled={busy || (s.finished && saver.current.done)} onClick={restart}>↺ Reiniciar</Btn>
        </div>
        <div className="w-full text-right text-[10px] text-gray-600">
          {saveState}
          {s.finished && !saver.current.done && <Btn small className="ml-2" onClick={() => void save(true)}>Salvar resultado</Btn>}
        </div>
      </div>
      {race?.flag === "red" && <div className="rounded-lg border border-f1 bg-red-950 p-3 text-sm font-bold">🟥 Corrida interrompida. Abra “Direção” para escolher como retomar.
        <Btn small className="ml-3" onClick={() => setTab("Direção")}>Abrir direção de prova</Btn></div>}

      <div className="grid gap-3 xl:grid-cols-[290px_minmax(0,1fr)_330px]">
        <Card title={race ? (notStarted ? "Grid de largada" : "Classificação ao vivo") : "Tempos"} className="order-2 max-h-[720px] overflow-y-auto !p-2 xl:order-1">
          {race && notStarted ? (
            <ol className="space-y-0.5">
              {race.cars.map((c, i) => (
                <li key={c.id} className={`flex items-center gap-1.5 rounded px-1.5 py-1 text-xs ${sel === c.id ? "bg-white/15" : ""}`}>
                  <b className="w-5">{i + 1}</b><Bar color={c.color} />
                  <button className="min-w-0 flex-1 truncate text-left font-bold" onClick={() => { setSelected(c.id); setTab("Piloto"); }}>{c.name}</button>
                  <Tyre c={c.compound} />
                  <Btn small disabled={i === 0} onClick={() => moveGrid(i, -1)} aria-label="Subir">▲</Btn>
                  <Btn small disabled={i === race.cars.length - 1} onClick={() => moveGrid(i, 1)} aria-label="Descer">▼</Btn>
                </li>
              ))}
            </ol>
          ) : race ? (
            <Tower s={race} selected={sel} onSelect={(id) => { setSelected(id); setTab("Piloto"); }} />
          ) : (
            <QualiTower s={s as QualiState} selected={sel} onSelect={(id) => { setSelected(id); setTab("Piloto"); }} />
          )}
        </Card>

        <div className="relative order-1 h-[430px] overflow-hidden rounded-xl border border-line bg-[#0d1410] sm:h-[560px] xl:order-2 xl:h-[720px]">
          <RaceCanvas track={track} scene={scene} selected={sel} onSelect={(id) => { setSelected(id); setTab("Piloto"); }} labels={labels} />
          <div className="absolute left-3 top-2 text-xs font-bold uppercase text-gray-300">{circuit.flag} {circuit.name}<div className="text-[10px] font-normal text-gray-500">{SESSION_LABEL[type]}</div></div>
          <label className="absolute right-3 top-2 flex items-center gap-1 text-[10px] text-gray-400"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> nomes</label>
          <Narration events={s.events} seconds={data.settings.narrationSeconds} skipping={busy} />
        </div>

        <Card className="order-3 max-h-[720px] overflow-y-auto !p-3">
          <div className="mb-3 flex flex-wrap gap-1">
            {(race ? ["Piloto", "Direção", "Eventos", "Clima", "Boxes"] : ["Piloto", "Eventos", "Clima"]).map((t) => (
              <Btn key={t} small tone={tab === t ? "primary" : "ghost"} onClick={() => setTab(t)}>{t}</Btn>
            ))}
          </div>
          {tab === "Piloto" && race && selCar && <CarPanel key={selCar.id} s={race} car={selCar} update={update} />}
          {tab === "Piloto" && !race && <QualiCar s={s as QualiState} id={sel} update={update} />}
          {tab === "Direção" && race && <ControlPanel s={race} update={update} />}
          {tab === "Eventos" && <EventLog events={s.events} />}
          {tab === "Clima" && <WeatherPanel s={s} update={update} />}
          {tab === "Boxes" && race && <PitTable s={race} />}
        </Card>
      </div>
    </div>
  );
}

function QualiTower({ s, selected, onSelect }: { s: QualiState; selected: number; onSelect: (id: number) => void }) {
  const order = qualiOrder(s);
  const practice = isPractice(s.type);
  const alive = order.filter((c) => !c.eliminated).length;
  const cut = practice || s.finished ? 0 : eliminationCount(s.cars.length, s.segment);
  const lead = order[0]?.times[s.segment];
  return (
    <ol className="space-y-0.5">
      {order.map((c, i) => {
        const time = c.eliminated ? c.times[c.eliminated - 1] : c.times[s.segment];
        return (
          <li key={c.id} className={cut && i === alive - cut ? "border-t-2 border-f1 pt-0.5" : ""}>
            <button onClick={() => onSelect(c.id)} className={`flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-xs ${selected === c.id ? "bg-white/15" : "hover:bg-panel2"} ${c.eliminated ? "opacity-45" : ""} ${cut && i >= alive - cut && !c.eliminated ? "bg-red-950/40" : ""}`}>
              <b className="w-5 text-right">{i + 1}</b><Bar color={c.color} />
              <span className="min-w-0 flex-1 truncate text-left font-bold">{c.name}</span>
              <span className="text-[10px]">{c.broken ? "💥" : c.phase === "flying" ? "🟣" : c.phase !== "garage" ? "🔄" : ""}</span>
              <span className="w-16 text-right tabular-nums">{time == null ? "—" : i === 0 || lead == null || c.eliminated ? fmtTime(time) : `+${(time - lead).toFixed(3)}`}</span>
              <Tyre c={c.compound} />
              <span className="w-5 text-right text-[10px] text-gray-500">{c.laps}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function QualiCar({ s, id, update }: { s: QualiState; id: number; update: () => void }) {
  const c = s.cars.find((x) => x.id === id)!;
  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center gap-2"><Avatar name={c.name} photo={c.photo} color={c.color} /><div><div className="text-sm font-black">#{c.number} {c.name}</div><div className="text-gray-400">{c.teamName}</div></div></div>
      <p>Situação: <b>{c.eliminated ? `Eliminado (P${c.finalPos})` : c.broken ? "Fora (acidente)" : { garage: "Na garagem", out: "Volta de saída", flying: "Volta rápida", in: "Voltando aos boxes", stopped: "Parado na pista" }[c.phase]}</b></p>
      <p>Melhor volta: <b>{fmtTime(c.best)}</b> · {c.laps} voltas · acerto {Math.round(c.setup * 100)}%</p>
      {!isPractice(s.type) && <p>{s.segments.map((_, i) => `${s.type === "SQ" ? "SQ" : "Q"}${i + 1}: ${fmtTime(c.times[i])}`).join("  ·  ")}</p>}
      <div>
        <div className="mb-1 font-bold uppercase text-gray-500">Pneus da próxima saída</div>
        <div className="flex flex-wrap gap-1">
          <Btn small tone={c.forced == null ? "active" : "ghost"} onClick={() => { c.forced = null; update(); }}>Automático</Btn>
          {(Object.keys(COMPOUNDS) as Compound[]).map((k) => <Btn key={k} small tone={c.forced === k ? "active" : "ghost"} onClick={() => { c.forced = k; update(); }}>{COMPOUNDS[k].label}</Btn>)}
        </div>
      </div>
      <Btn tone="primary" className="w-full" disabled={c.phase !== "garage" || !!c.eliminated || c.broken || s.finished || s.clock <= 0 || s.flag !== "green"} onClick={() => { sendOut(s, c.id); update(); }}>Enviar à pista agora</Btn>
    </div>
  );
}
