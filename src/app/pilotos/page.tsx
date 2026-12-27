"use client";
import { useState } from "react";
import { useGame } from "@/components/Shell";
import { Avatar, Btn, Card, Empty, Field, Header, Modal, readImage } from "@/components/ui";
import { activeSeason, flagOf, NATIONS, SESSION_LABEL, standings, type Driver } from "@/lib/game";
import type { Attrs } from "@/engine/types";

const ATTR: Record<keyof Attrs, string> = {
  overall: "Habilidade geral", quali: "Ritmo de classificação", race: "Ritmo de corrida", consistency: "Consistência", wet: "Pista molhada",
  tyre: "Gestão de pneus", experience: "Experiência", overtaking: "Ultrapassagem", control: "Controle do carro",
};
const keys = Object.keys(ATTR) as (keyof Attrs)[];
type Draft = Omit<Driver, "id"> & { id?: number };

export default function Drivers() {
  const { data, act } = useGame();
  const [edit, setEdit] = useState<Draft | null>(null);
  const [history, setHistory] = useState<Driver | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const season = activeSeason(data);
  const table = season ? standings(data, season.id).drivers : [];
  const team = (id: number | null) => data.teams.find((t) => t.id === id);
  const list = data.drivers
    .filter((d) => d.name.toLowerCase().includes(q.toLowerCase()) && (filter === "all" || d.role === filter || String(d.teamId) === filter))
    .sort((a, b) => b.attrs.overall - a.attrs.overall);
  const freeNumber = () => { let n = 2; while (data.drivers.some((d) => d.number === n)) n++; return n; };
  const fresh = (): Draft => ({ name: "", number: freeNumber(), nationality: "BR", photo: "", age: 22, teamId: null, role: "livre", attrs: Object.fromEntries(keys.map((k) => [k, 78])) as unknown as Attrs });

  return (
    <div>
      <Header title="Pilotos" sub={`${data.drivers.length} pilotos · contratações, transferências e reservas`}>
        <input className="!w-44" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="!w-44" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Todos</option><option value="titular">Titulares</option><option value="reserva">Reservas</option><option value="livre">Sem equipe</option>
          {data.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <Btn tone="primary" onClick={() => setEdit(fresh())}>+ Novo piloto</Btn>
      </Header>
      {!list.length && <Empty>Nenhum piloto encontrado.</Empty>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {list.map((d) => {
          const t = team(d.teamId), st = table.find((x) => x.id === d.id);
          return (
            <Card key={d.id} className="!p-3">
              <div className="flex items-center gap-3">
                <Avatar name={d.name} photo={d.photo} color={t?.color} size={52} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-black">{flagOf(d.nationality)} {d.name}</div>
                  <div className="truncate text-xs text-gray-400">{t?.name ?? "Agente livre"} · {d.role} · {d.age} anos</div>
                </div>
                <div className="text-center"><div className="text-xl font-black italic" style={{ color: t?.color }}>#{d.number}</div><div className="rounded bg-panel2 px-1 text-xs font-bold">{d.attrs.overall}</div></div>
              </div>
              <div className="my-2 grid grid-cols-4 gap-1 text-center text-[10px] text-gray-500">
                {keys.slice(1).map((k) => <div key={k} className="rounded bg-panel2 py-0.5" title={ATTR[k]}><div className="truncate px-1">{ATTR[k].split(" ").pop()}</div><b className="text-xs text-white">{d.attrs[k]}</b></div>)}
              </div>
              <div className="mb-2 text-xs text-gray-400">{st?.points ?? 0} pts · {st?.wins ?? 0} vit · {st?.podiums ?? 0} pód · {st?.poles ?? 0} poles</div>
              <div className="flex gap-1">
                <Btn small onClick={() => setEdit(structuredClone(d))}>{d.role === "livre" ? "Contratar / editar" : "Editar / transferir"}</Btn>
                <Btn small onClick={() => setHistory(d)}>Histórico</Btn>
                <Btn small tone="danger" className="ml-auto" onClick={() => confirm(`Excluir ${d.name}?`) && act({ action: "driver.delete", id: d.id }, "Piloto excluído")}>Excluir</Btn>
              </div>
            </Card>
          );
        })}
      </div>
      {history && (
        <Modal wide title={`Desempenho · ${history.name}`} onClose={() => setHistory(null)}>
          <div className="max-h-[60vh] overflow-auto">
            <table><thead><tr><th>Etapa</th><th>Sessão</th><th>Equipe</th><th>Pos</th><th>Grid</th><th>Situação</th></tr></thead>
              <tbody>
                {data.sessions.filter((s) => s.status === "done" && !s.type.startsWith("FP")).map((s) => {
                  const r = s.results?.find((x) => x.driverId === history.id);
                  const round = data.rounds.find((x) => x.id === s.roundId);
                  if (!r || !round) return null;
                  return <tr key={s.id}><td>{data.seasons.find((x) => x.id === round.seasonId)?.year} · {data.circuits.find((c) => c.id === round.circuitId)?.name}</td><td>{SESSION_LABEL[s.type]}</td><td>{r.teamName}</td><td className="font-bold">{r.pos}</td><td>{r.grid || "—"}</td><td>{r.status}{r.reason && ` · ${r.reason}`}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </Modal>
      )}
      {edit && (
        <Modal title={edit.id ? "Editar piloto" : "Novo piloto"} onClose={() => setEdit(null)}>
          <form className="grid grid-cols-2 gap-3" onSubmit={async (e) => { e.preventDefault(); if (await act({ action: "driver.save", driver: edit }, "Piloto salvo")) setEdit(null); }}>
            <Field label="Nome completo"><input required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="Número"><input type="number" min={0} max={999} value={edit.number} onChange={(e) => setEdit({ ...edit, number: Number(e.target.value) })} /></Field>
            <Field label="Nacionalidade"><select value={edit.nationality} onChange={(e) => setEdit({ ...edit, nationality: e.target.value })}>{Object.entries(NATIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
            <Field label="Idade"><input type="number" min={15} max={70} value={edit.age} onChange={(e) => setEdit({ ...edit, age: Number(e.target.value) })} /></Field>
            <Field label="Equipe"><select value={edit.teamId ?? ""} onChange={(e) => setEdit({ ...edit, teamId: e.target.value ? Number(e.target.value) : null, role: e.target.value ? (edit.role === "livre" ? "reserva" : edit.role) : "livre" })}><option value="">Sem equipe</option>{data.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
            <Field label="Função"><select disabled={!edit.teamId} value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value as Driver["role"] })}>{edit.teamId ? <><option value="titular">Titular</option><option value="reserva">Reserva</option></> : <option value="livre">Livre</option>}</select></Field>
            <Field label="Foto"><input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setEdit({ ...edit, photo: await readImage(e.target.files[0]) })} /></Field>
            <div className="flex items-end gap-2"><Avatar name={edit.name || "?"} photo={edit.photo} />{edit.photo && <Btn small onClick={() => setEdit({ ...edit, photo: "" })}>Remover foto</Btn>}</div>
            {keys.map((k) => <Field key={k} label={`${ATTR[k]}: ${edit.attrs[k]}`}><input type="range" min={40} max={99} value={edit.attrs[k]} onChange={(e) => setEdit({ ...edit, attrs: { ...edit.attrs, [k]: Number(e.target.value) } })} /></Field>)}
            <Btn type="submit" tone="primary" className="col-span-2">Salvar piloto</Btn>
          </form>
        </Modal>
      )}
    </div>
  );
}
