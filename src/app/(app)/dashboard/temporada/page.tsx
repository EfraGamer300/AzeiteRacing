"use client";
import Link from "next/link";
import { useState } from "react";
import { useGame } from "@/components/Shell";
import Chart from "@/components/Chart";
import { Bar, Btn, Card, Field, Header } from "@/components/ui";
import { activeSeason, findSession, roundDone, seasonRounds, standings } from "@/lib/game";

export default function SeasonPage() {
  const { data, act } = useGame();
  const season = activeSeason(data);
  const rounds = season ? seasonRounds(data, season.id) : [];
  const done = rounds.filter((r) => roundDone(data, r));
  const table = season ? standings(data, season.id) : null;
  const [name, setName] = useState("Mundial de Fórmula");
  const [year, setYear] = useState((season?.year ?? 2025) + 1);
  const [ids, setIds] = useState<number[]>(() => data.circuits.map((c) => c.id));
  const toggle = (id: number) => setIds(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  const champion = rounds.length > 0 && done.length === rounds.length;

  return (
    <div>
      <Header title="Temporada" sub={season ? `${season.name} ${season.year} · ${done.length} de ${rounds.length} etapas concluídas` : "Nenhuma temporada"}>
        <Link href="/dashboard/calendario" className="rounded-lg bg-f1 px-4 py-2 text-sm font-bold">Editar calendário</Link>
      </Header>
      {champion && table?.drivers[0] && <div className="mb-4 rounded-xl border border-amber-500 bg-amber-950/40 p-4 text-lg font-black">🏆 Campeão: {table.drivers[0].name} · Construtores: {table.teams[0]?.name}</div>}
      <div className="mb-4 h-2 overflow-hidden rounded bg-panel2"><div className="h-full bg-f1" style={{ width: `${rounds.length ? (done.length / rounds.length) * 100 : 0}%` }} /></div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Evolução do campeonato">
          <Chart labels={done.map((r) => String(r.position))} series={(table?.drivers.slice(0, 6) ?? []).map((d) => ({ name: d.name, color: d.color, values: done.map((_, i) => done.slice(0, i + 1).reduce((s, r) => s + (d.byRound[r.id]?.points ?? 0), 0)) }))} />
        </Card>
        <Card title="Etapas e vencedores">
          <div className="max-h-80 overflow-auto">
            <table><thead><tr><th>#</th><th>GP</th><th>Situação</th><th>Vencedor</th></tr></thead><tbody>
              {rounds.map((r) => {
                const win = findSession(data, r.id, "RACE")?.results?.[0];
                const started = data.sessions.some((s) => s.roundId === r.id);
                return <tr key={r.id}><td>{r.position}</td><td>{data.circuits.find((c) => c.id === r.circuitId)?.flag} {data.circuits.find((c) => c.id === r.circuitId)?.country}</td><td>{roundDone(data, r) ? "✓ Concluída" : started ? "Em andamento" : "Pendente"}</td><td>{win && roundDone(data, r) ? <><Bar color={win.color} />{win.driverName}</> : "—"}</td></tr>;
              })}
            </tbody></table>
          </div>
        </Card>
        <Card title="Temporadas salvas">
          <ul className="space-y-2">
            {data.seasons.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-panel2 p-2 text-sm">
                <b>{s.name} {s.year}</b>{s.id === season?.id && <span className="rounded bg-f1 px-1.5 text-[10px] font-bold">ATIVA</span>}
                <span className="ml-auto flex gap-1">
                  {s.id !== season?.id && <Btn small onClick={() => act({ action: "season.activate", id: s.id }, "Temporada ativada")}>Ativar</Btn>}
                  <Btn small onClick={() => confirm("Apagar todos os resultados desta temporada?") && act({ action: "season.reset", id: s.id }, "Temporada reiniciada")}>Reiniciar</Btn>
                  <Btn small tone="danger" onClick={() => confirm(`Excluir ${s.name} ${s.year}?`) && act({ action: "season.delete", id: s.id }, "Temporada excluída")}>Excluir</Btn>
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Criar temporada">
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void act({ action: "season.create", name, year, circuitIds: data.circuits.filter((c) => ids.includes(c.id)).map((c) => c.id) }, "Nova temporada criada e ativada"); }}>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2"><Field label="Nome do campeonato"><input value={name} onChange={(e) => setName(e.target.value)} required /></Field></div>
              <Field label="Ano"><input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} /></Field>
            </div>
            <div className="flex gap-2 text-xs"><Btn small onClick={() => setIds(data.circuits.map((c) => c.id))}>Todos</Btn><Btn small onClick={() => setIds([])}>Nenhum</Btn><span className="self-center text-gray-500">{ids.length} circuitos</span></div>
            <div className="grid max-h-44 grid-cols-2 gap-1 overflow-auto text-xs">
              {data.circuits.map((c) => <label key={c.id} className="flex items-center gap-1"><input type="checkbox" checked={ids.includes(c.id)} onChange={() => toggle(c.id)} />{c.flag} {c.name}</label>)}
            </div>
            <Btn type="submit" tone="primary" className="w-full">Criar temporada</Btn>
          </form>
        </Card>
      </div>
    </div>
  );
}
