"use client";
import { useEffect, useState } from "react";
import { useGame } from "@/components/Shell";
import Results from "@/components/Results";
import { EventLog } from "@/components/Narration";
import { Bar, Btn, Card, Empty, Header, Tyre } from "@/components/ui";
import { activeSeason, isRace, SESSION_LABEL, standings, type SessionRow } from "@/lib/game";
import { fmtTime } from "@/engine/core";
import type { GameEvent } from "@/engine/types";

const TABS = ["Resultados", "Campeonatos", "Estatísticas", "Pitstops", "Estratégias", "Acidentes e abandonos", "Comparar pilotos"];

export default function History() {
  const { data, act } = useGame();
  const [tab, setTab] = useState(TABS[0]);
  const done = data.sessions.filter((s) => s.status === "done").sort((a, b) => b.id - a.id);
  const races = done.filter((s) => isRace(s.type));
  const label = (s: SessionRow) => {
    const r = data.rounds.find((x) => x.id === s.roundId);
    const c = data.circuits.find((x) => x.id === r?.circuitId);
    return `${data.seasons.find((x) => x.id === r?.seasonId)?.year ?? ""} · ${c?.flag ?? ""} ${c?.name ?? "?"} · ${SESSION_LABEL[s.type]}`;
  };
  const all = standings(data, "all");

  return (
    <div>
      <Header title="Histórico e estatísticas" sub={`${done.length} sessões registradas · ${races.length} corridas`} />
      <div className="mb-4 flex flex-wrap gap-1">{TABS.map((t) => <Btn key={t} small tone={tab === t ? "primary" : "ghost"} onClick={() => setTab(t)}>{t}</Btn>)}</div>

      {tab === "Resultados" && <SessionBrowser done={done} label={label} act={act} />}

      {tab === "Campeonatos" && (
        <div className="grid gap-4 md:grid-cols-2">
          {data.seasons.map((se) => {
            const t = standings(data, se.id);
            return (
              <Card key={se.id} title={`${se.name} ${se.year}${se.id === activeSeason(data)?.id ? " (ativa)" : ""}`}>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[t.drivers, t.teams].map((list, k) => <ol key={k}>{list.slice(0, 5).map((x, i) => <li key={x.id}>{i + 1}. <Bar color={x.color} />{x.name} <b>{x.points}</b></li>)}</ol>)}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "Estatísticas" && (
        <div className="grid gap-4 xl:grid-cols-2">
          {([["Pilotos", all.drivers], ["Equipes", all.teams]] as const).map(([title, list]) => (
            <Card key={title} title={`${title} — todas as temporadas`} className="overflow-x-auto">
              <table><thead><tr><th>Nome</th><th>Vit</th><th>Pód</th><th>Poles</th><th>VR</th><th>Aband.</th><th>Pts</th></tr></thead>
                <tbody>{[...list].sort((a, b) => b.wins - a.wins || b.podiums - a.podiums || b.points - a.points).map((x) => <tr key={x.id}><td><Bar color={x.color} />{x.name}</td><td>{x.wins}</td><td>{x.podiums}</td><td>{x.poles}</td><td>{x.fastest}</td><td>{x.dnfs}</td><td>{x.points}</td></tr>)}</tbody>
              </table>
            </Card>
          ))}
        </div>
      )}

      {tab === "Pitstops" && <PitStats races={races} label={label} />}

      {tab === "Estratégias" && (
        <div className="space-y-4">
          {!races.length && <Empty>Dispute uma corrida para ver as estratégias.</Empty>}
          {races.map((s) => (
            <Card key={s.id} title={label(s)}>
              <div className="grid gap-x-6 gap-y-1 text-xs md:grid-cols-2">
                {s.results?.map((r) => <div key={r.driverId} className="flex items-center gap-2"><b className="w-5">{r.pos}</b><Bar color={r.color} /><span className="w-36 truncate">{r.driverName}</span><span className="flex gap-1">{r.stints.map((c, i) => <Tyre key={i} c={c} />)}</span><span className="text-gray-500">{r.pits} parada(s) · {s.stats?.pitStops?.filter((p) => p.driverId === r.driverId).map((p) => `V${p.lap}`).join(", ")}</span></div>)}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "Acidentes e abandonos" && (
        <div className="space-y-4">
          {!races.length && <Empty>Nenhum incidente registrado.</Empty>}
          {races.map((s) => {
            const out = s.results?.filter((r) => r.status !== "FIN") ?? [];
            const c = s.stats?.counters;
            return (
              <Card key={s.id} title={label(s)}>
                <p className="mb-1 text-sm">{c?.incidents ?? 0} incidentes · {c?.sc ?? 0} SC · {c?.vsc ?? 0} VSC · {c?.red ?? 0} vermelhas · {c?.overtakes ?? 0} ultrapassagens</p>
                {out.length > 0 && <p className="mb-2 text-sm text-red-300">Fora: {out.map((r) => `${r.driverName} (${r.reason || r.status})`).join(", ")}</p>}
                <ul className="max-h-40 overflow-auto text-xs text-gray-400">{s.stats?.incidents?.map((i, k) => <li key={k}>V{i.lap} — {i.text}</li>)}</ul>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "Comparar pilotos" && <Compare />}
    </div>
  );
}

function SessionBrowser({ done, label, act }: { done: SessionRow[]; label: (s: SessionRow) => string; act: ReturnType<typeof useGame>["act"] }) {
  const { data } = useGame();
  const [id, setId] = useState(done[0]?.id ?? 0);
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [pen, setPen] = useState({ driverId: 0, seconds: 5 });
  const s = done.find((x) => x.id === id) ?? done[0];
  useEffect(() => {
    if (!s) return;
    fetch(`/api/session?roundId=${s.roundId}&type=${s.type}`).then((r) => r.json()).then((j) => setEvents(j?.events ?? []));
  }, [s?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!s) return <Empty>Nenhuma sessão concluída ainda.</Empty>;
  const driverId = s.results?.some((r) => r.driverId === pen.driverId) ? pen.driverId : s.results?.[0]?.driverId ?? 0;
  return (
    <div className="space-y-4">
      <select value={s.id} onChange={(e) => setId(Number(e.target.value))}>{done.map((x) => <option key={x.id} value={x.id}>{label(x)}</option>)}</select>
      <Card title="Resultado"><Results row={s} settings={data.settings} /></Card>
      {isRace(s.type) && (
        <Card title="Comissários: penalidade pós-corrida">
          <div className="flex flex-wrap items-center gap-2">
            <select className="!w-56" value={driverId} onChange={(e) => setPen({ ...pen, driverId: Number(e.target.value) })}>{s.results?.map((r) => <option key={r.driverId} value={r.driverId}>{r.pos}. {r.driverName}</option>)}</select>
            <select className="!w-32" value={pen.seconds} onChange={(e) => setPen({ ...pen, seconds: Number(e.target.value) })}>{[5, 10, 20, 30].map((n) => <option key={n} value={n}>+{n} segundos</option>)}</select>
            <Btn onClick={() => act({ action: "session.penalty", id: s.id, driverId, seconds: pen.seconds }, "Penalidade aplicada")}>Aplicar tempo</Btn>
            <Btn tone="danger" onClick={() => confirm("Desclassificar o piloto?") && act({ action: "session.penalty", id: s.id, driverId, dsq: true }, "Piloto desclassificado")}>Desclassificar</Btn>
          </div>
        </Card>
      )}
      <Card title="Acontecimentos"><div className="max-h-96 overflow-auto"><EventLog events={events} /></div></Card>
    </div>
  );
}

function PitStats({ races, label }: { races: SessionRow[]; label: (s: SessionRow) => string }) {
  const stops = races.flatMap((s) => (s.stats?.pitStops ?? []).map((p) => ({ ...p, race: label(s) })));
  if (!stops.length) return <Empty>Nenhum pitstop registrado.</Empty>;
  const teams = [...new Set(stops.map((p) => p.team))].map((t) => {
    const l = stops.filter((p) => p.team === t);
    return { t, n: l.length, avg: l.reduce((a, p) => a + p.duration, 0) / l.length, best: Math.min(...l.map((p) => p.duration)), errors: l.filter((p) => p.error).length };
  }).sort((a, b) => a.avg - b.avg);
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Desempenho por equipe"><table><thead><tr><th>Equipe</th><th>Paradas</th><th>Média</th><th>Melhor</th><th>Erros</th></tr></thead><tbody>{teams.map((x) => <tr key={x.t}><td>{x.t}</td><td>{x.n}</td><td>{x.avg.toFixed(2)}s</td><td>{x.best.toFixed(2)}s</td><td>{x.errors}</td></tr>)}</tbody></table></Card>
      <Card title="Paradas mais rápidas"><table><thead><tr><th>Piloto</th><th>Tempo</th><th>Volta</th><th>Corrida</th></tr></thead><tbody>{[...stops].sort((a, b) => a.duration - b.duration).slice(0, 15).map((p, i) => <tr key={i}><td>{p.driver}</td><td className="font-bold">{p.duration.toFixed(2)}s</td><td>{p.lap}</td><td className="text-gray-500">{p.race}</td></tr>)}</tbody></table></Card>
    </div>
  );
}

function Compare() {
  const { data } = useGame();
  const [a, setA] = useState(data.drivers[0]?.id ?? 0);
  const [b, setB] = useState(data.drivers[1]?.id ?? 0);
  const all = standings(data, "all").drivers;
  const info = (id: number) => ({ d: data.drivers.find((x) => x.id === id), s: all.find((x) => x.id === id) });
  const A = info(a), B = info(b);
  if (!A.d || !B.d) return <Empty>Cadastre ao menos dois pilotos.</Empty>;
  let ahead = [0, 0];
  for (const s of data.sessions.filter((s) => s.type === "RACE" && s.status === "done")) {
    const x = s.results?.find((r) => r.driverId === a), y = s.results?.find((r) => r.driverId === b);
    if (x && y) ahead = x.pos < y.pos ? [ahead[0] + 1, ahead[1]] : [ahead[0], ahead[1] + 1];
  }
  const best = (id: number) => Math.min(...data.sessions.flatMap((s) => s.results?.filter((r) => r.driverId === id && r.bestLap && isRace(s.type)).map((r) => r.bestLap!) ?? []));
  const rows: [string, number, number, ((n: number) => string)?][] = [
    ["Pontos", A.s?.points ?? 0, B.s?.points ?? 0], ["Vitórias", A.s?.wins ?? 0, B.s?.wins ?? 0], ["Pódios", A.s?.podiums ?? 0, B.s?.podiums ?? 0], ["Poles", A.s?.poles ?? 0, B.s?.poles ?? 0],
    ["À frente em corrida", ahead[0], ahead[1]], ["Melhor volta em corrida", best(a), best(b), (n) => (isFinite(n) ? fmtTime(n) : "—")],
    ["Habilidade geral", A.d.attrs.overall, B.d.attrs.overall], ["Classificação", A.d.attrs.quali, B.d.attrs.quali], ["Ritmo de corrida", A.d.attrs.race, B.d.attrs.race], ["Consistência", A.d.attrs.consistency, B.d.attrs.consistency],
    ["Chuva", A.d.attrs.wet, B.d.attrs.wet], ["Pneus", A.d.attrs.tyre, B.d.attrs.tyre], ["Ultrapassagem", A.d.attrs.overtaking, B.d.attrs.overtaking], ["Controle", A.d.attrs.control, B.d.attrs.control],
  ];
  return (
    <Card>
      <div className="mb-3 grid grid-cols-2 gap-3">
        {([[a, setA], [b, setB]] as const).map(([v, set], i) => <select key={i} value={v} onChange={(e) => set(Number(e.target.value))}>{data.drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>)}
      </div>
      <table><tbody>{rows.map(([l, x, y, f]) => {
        const lower = l.startsWith("Melhor");
        return <tr key={l}><td className={`w-1/3 text-right text-base ${x !== y && (lower ? x < y : x > y) ? "font-black text-emerald-400" : ""}`}>{f ? f(x) : x}</td><td className="text-center text-xs uppercase text-gray-500">{l}</td><td className={`w-1/3 text-base ${x !== y && (lower ? y < x : y > x) ? "font-black text-emerald-400" : ""}`}>{f ? f(y) : y}</td></tr>;
      })}</tbody></table>
    </Card>
  );
}
