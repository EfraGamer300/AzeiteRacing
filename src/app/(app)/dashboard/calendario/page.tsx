"use client";
import Link from "next/link";
import { useState } from "react";
import { useGame } from "@/components/Shell";
import TrackMap from "@/components/TrackMap";
import { Bar, Btn, Card, Empty, Header } from "@/components/ui";
import { activeSeason, findSession, nextEvent, roundDone, seasonRounds, SESSION_LABEL, weekend } from "@/lib/game";
import { INITIAL_WEATHER } from "@/engine/core";

export default function Calendar() {
  const { data, act } = useGame();
  const season = activeSeason(data);
  const rounds = season ? seasonRounds(data, season.id) : [];
  const next = nextEvent(data);
  const [add, setAdd] = useState<number>(data.circuits[0]?.id ?? 0);
  if (!season) return <><Header title="Calendário" /><Empty>Crie uma temporada em <Link className="text-yellow-400 underline" href="/dashboard/temporada">Temporada</Link>.</Empty></>;
  const upd = (id: number, fields: Record<string, unknown>) => act({ action: "round.update", id, ...fields });

  return (
    <div>
      <Header title="Calendário" sub={`${season.name} ${season.year} · ${rounds.length} etapas · ${rounds.filter((r) => r.sprint).length} Sprints`}>
        <select className="!w-56" value={add} onChange={(e) => setAdd(Number(e.target.value))}>{data.circuits.map((c) => <option key={c.id} value={c.id}>{c.flag} {c.name}</option>)}</select>
        <Btn tone="primary" disabled={!data.circuits.length} onClick={() => act({ action: "round.add", seasonId: season.id, circuitId: data.circuits.some((c) => c.id === add) ? add : data.circuits[0].id }, "Etapa adicionada")}>+ Adicionar etapa</Btn>
      </Header>
      <div className="space-y-3">
        {!rounds.length && <Empty>Calendário vazio. Adicione a primeira corrida.</Empty>}
        {rounds.map((r, i) => {
          const c = data.circuits.find((c) => c.id === r.circuitId)!;
          const started = data.sessions.some((s) => s.roundId === r.id);
          const isNext = next?.round.id === r.id;
          const results = findSession(data, r.id, "RACE")?.results;
          return (
            <Card key={r.id} className={`!p-3 ${isNext ? "!border-f1" : ""}`}>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-col gap-1"><Btn small disabled={i === 0 || started} onClick={() => act({ action: "round.move", id: r.id, dir: -1 })}>▲</Btn><Btn small disabled={i === rounds.length - 1 || started} onClick={() => act({ action: "round.move", id: r.id, dir: 1 })}>▼</Btn></div>
                <b className="w-8 text-2xl italic text-gray-500">{r.position}</b>
                <TrackMap path={c.path} className="h-16 w-24" />
                <div className="min-w-[200px] flex-1">
                  <select value={r.circuitId} disabled={started} onChange={(e) => upd(r.id, { circuitId: Number(e.target.value) })}>{data.circuits.map((x) => <option key={x.id} value={x.id}>{x.flag} {x.name} — {x.country}</option>)}</select>
                  <div className="mt-1 text-xs">
                    {isNext && <span className="mr-2 rounded bg-f1 px-1.5 font-bold">PRÓXIMA</span>}
                    <span className="text-gray-400">{roundDone(data, r) ? "✓ Concluída" : started ? "Fim de semana em andamento" : "Pendente"}</span>
                  </div>
                </div>
                <label className="text-[10px] uppercase text-gray-500">Data<input type="date" className="!w-36" defaultValue={r.date} key={r.date} onBlur={(e) => e.target.value && e.target.value !== r.date && upd(r.id, { date: e.target.value })} /></label>
                <label className="text-[10px] uppercase text-gray-500">Voltas<input type="number" min={1} max={200} className="!w-20" defaultValue={r.laps} key={`l${r.laps}`} onBlur={(e) => Number(e.target.value) !== r.laps && upd(r.id, { laps: Number(e.target.value) })} /></label>
                {r.sprint && <label className="text-[10px] uppercase text-gray-500">V. Sprint<input type="number" min={1} max={100} className="!w-20" defaultValue={r.sprintLaps} key={`s${r.sprintLaps}`} onBlur={(e) => Number(e.target.value) !== r.sprintLaps && upd(r.id, { sprintLaps: Number(e.target.value) })} /></label>}
                <label className="text-[10px] uppercase text-gray-500">Clima inicial<select className="!w-40" value={r.weather} onChange={(e) => upd(r.id, { weather: e.target.value })}>{Object.entries(INITIAL_WEATHER).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                <label className="flex items-center gap-1 text-sm font-bold"><input type="checkbox" checked={r.sprint} disabled={started} onChange={(e) => upd(r.id, { sprint: e.target.checked })} />Sprint</label>
                <div className="flex flex-col gap-1">
                  {started && <Btn small onClick={() => confirm("Apagar todos os resultados deste fim de semana?") && act({ action: "session.weekendReset", roundId: r.id }, "Fim de semana reiniciado")}>Reiniciar</Btn>}
                  <Btn small tone="danger" onClick={() => confirm("Remover esta etapa e seus resultados?") && act({ action: "round.delete", id: r.id }, "Etapa removida")}>Remover</Btn>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1 text-[11px]">
                {weekend(r.sprint).map((t) => <span key={t} className={`rounded px-2 py-0.5 ${findSession(data, r.id, t)?.status === "done" ? "bg-emerald-900" : "bg-panel2 text-gray-400"}`}>{SESSION_LABEL[t]}</span>)}
                {results && <span className="ml-auto text-xs">Pódio: {results.slice(0, 3).map((x) => <span key={x.driverId} className="ml-2"><Bar color={x.color} />{x.driverName}</span>)}</span>}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
