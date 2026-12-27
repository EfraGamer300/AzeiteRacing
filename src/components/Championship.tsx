"use client";
import { useState } from "react";
import { useGame } from "./Shell";
import Chart from "./Chart";
import { Bar, Card, Empty, Header } from "./ui";
import { activeSeason, roundDone, seasonRounds, standings } from "@/lib/game";

export default function Championship({ kind }: { kind: "drivers" | "teams" }) {
  const { data } = useGame();
  const [sid, setSid] = useState(activeSeason(data)?.id ?? 0);
  const season = data.seasons.find((s) => s.id === sid) ?? activeSeason(data);
  const title = kind === "drivers" ? "Campeonato de Pilotos" : "Campeonato de Construtores";
  if (!season) return <><Header title={title} /><Empty>Nenhuma temporada criada.</Empty></>;
  const list = standings(data, season.id)[kind];
  const rounds = seasonRounds(data, season.id).filter((r) => data.sessions.some((s) => s.roundId === r.id && s.status === "done" && (s.type === "RACE" || s.type === "SPRINT")));
  const flag = (cid: number) => data.circuits.find((c) => c.id === cid)?.flag;
  return (
    <div>
      <Header title={title} sub={`${season.name} ${season.year} · ${seasonRounds(data, season.id).filter((r) => roundDone(data, r)).length} corridas disputadas`}>
        <select className="!w-60" value={season.id} onChange={(e) => setSid(Number(e.target.value))}>{data.seasons.map((s) => <option key={s.id} value={s.id}>{s.name} {s.year}</option>)}</select>
      </Header>
      <Card className="mb-4 overflow-x-auto" title="Classificação geral">
        <table>
          <thead><tr><th>Pos</th><th>{kind === "drivers" ? "Piloto" : "Equipe"}</th>{kind === "drivers" && <th>Equipe</th>}<th>Pts</th><th>Vitórias</th><th>Pódios</th><th>Poles</th><th>V. rápidas</th><th>Abandonos</th></tr></thead>
          <tbody>{list.map((x, i) => (
            <tr key={x.id}><td className="font-black">{i + 1}</td><td className="font-bold"><Bar color={x.color} />{x.name}</td>{kind === "drivers" && <td className="text-gray-400">{x.teamName}</td>}<td className="text-base font-black">{x.points}</td><td>{x.wins}</td><td>{x.podiums}</td><td>{x.poles}</td><td>{x.fastest}</td><td>{x.dnfs}</td></tr>
          ))}</tbody>
        </table>
        {!list.length && <p className="p-4 text-sm text-gray-500">Sem participantes.</p>}
      </Card>
      <Card className="mb-4 overflow-x-auto" title="Resultados por etapa">
        {rounds.length ? (
          <table>
            <thead><tr><th>{kind === "drivers" ? "Piloto" : "Equipe"}</th>{rounds.map((r) => <th key={r.id} title={data.circuits.find((c) => c.id === r.circuitId)?.name}>{flag(r.circuitId)} {r.position}</th>)}</tr></thead>
            <tbody>{list.map((x) => (
              <tr key={x.id}><td className="font-bold"><Bar color={x.color} />{x.name}</td>{rounds.map((r) => { const c = x.byRound[r.id]; return <td key={r.id} title={c ? `${c.points} pts` : ""}>{c?.race || "—"}{c?.sprint && <div className="text-[10px] text-gray-500">S: {c.sprint}</div>}</td>; })}</tr>
            ))}</tbody>
          </table>
        ) : <p className="text-sm text-gray-500">Nenhum resultado ainda.</p>}
      </Card>
      <Card title="Evolução">
        <Chart labels={rounds.map((r) => String(r.position))} series={list.slice(0, 8).map((x) => ({ name: x.name, color: x.color, values: rounds.map((_, i) => rounds.slice(0, i + 1).reduce((s, r) => s + (x.byRound[r.id]?.points ?? 0), 0)) }))} />
      </Card>
    </div>
  );
}
