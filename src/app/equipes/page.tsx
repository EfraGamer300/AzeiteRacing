"use client";
import { useState } from "react";
import { useGame } from "@/components/Shell";
import { Avatar, Btn, Card, Empty, Field, Header, Modal, readImage } from "@/components/ui";
import { activeSeason, flagOf, NATIONS, seasonRounds, standings, type Team } from "@/lib/game";

const blank: Omit<Team, "id"> = { name: "", shortName: "", logo: "", nationality: "BR", color: "#facc15", color2: "#ffffff", perf: { power: 82, aero: 82, chassis: 82, reliability: 85 }, pitEfficiency: 82 };
const PERF = { power: "Potência do motor", aero: "Aerodinâmica", chassis: "Chassi", reliability: "Confiabilidade" } as const;

export default function Teams() {
  const { data, act } = useGame();
  const [edit, setEdit] = useState<(Omit<Team, "id"> & { id?: number }) | null>(null);
  const [history, setHistory] = useState<Team | null>(null);
  const season = activeSeason(data);
  const table = season ? standings(data, season.id).teams : [];
  const rounds = season ? seasonRounds(data, season.id) : [];
  const logo = (t: { logo: string; shortName: string; color: string; color2: string }, size = 48) =>
    t.logo ? <Avatar name={t.shortName} photo={t.logo} color={t.color} size={size} /> : <span className="grid shrink-0 place-items-center rounded-lg font-black italic" style={{ background: t.color, color: t.color2, width: size, height: size, textShadow: "0 0 3px #000" }}>{t.shortName}</span>;

  return (
    <div>
      <Header title="Equipes" sub={`${data.teams.length} equipes · sem limite de inscrições`}><Btn tone="primary" onClick={() => setEdit({ ...blank })}>+ Nova equipe</Btn></Header>
      {!data.teams.length && <Empty>Nenhuma equipe. Crie a primeira.</Empty>}
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {data.teams.map((t) => {
          const mine = data.drivers.filter((d) => d.teamId === t.id).sort((a, b) => (a.role === "titular" ? 0 : 1) - (b.role === "titular" ? 0 : 1));
          const st = table.find((x) => x.id === t.id);
          return (
            <Card key={t.id} className="border-t-4" >
              <div className="-mt-4 mb-3 h-1" style={{ background: `linear-gradient(90deg, ${t.color} 70%, ${t.color2})` }} />
              <div className="flex items-center gap-3">
                {logo(t)}
                <div className="min-w-0 flex-1"><h2 className="truncate text-lg font-black uppercase italic">{t.name}</h2><p className="text-xs text-gray-400">{flagOf(t.nationality)} {t.shortName} · pit crew {t.pitEfficiency}</p></div>
                <div className="text-right"><div className="text-2xl font-black">{st?.points ?? 0}</div><div className="text-[10px] uppercase text-gray-500">pontos</div></div>
              </div>
              <div className="my-3 space-y-1">
                {(Object.keys(PERF) as (keyof typeof PERF)[]).map((k) => (
                  <div key={k} className="flex items-center gap-2 text-[11px]"><span className="w-28 text-gray-500">{PERF[k]}</span><div className="h-1.5 flex-1 rounded bg-panel2"><div className="h-full rounded" style={{ width: `${t.perf[k]}%`, background: t.color }} /></div><b className="w-6 text-right">{t.perf[k]}</b></div>
                ))}
              </div>
              <ul className="space-y-1 text-sm">
                {mine.map((d) => (
                  <li key={d.id} className="flex items-center gap-2"><Avatar name={d.name} photo={d.photo} color={t.color} size={26} /><span className="truncate">#{d.number} {d.name}</span>
                    <span className={`rounded px-1 text-[10px] font-bold uppercase ${d.role === "titular" ? "bg-emerald-900" : "bg-panel2 text-gray-400"}`}>{d.role}</span>
                    {d.role === "reserva" && (
                      <select className="!ml-auto !w-32 !py-0.5 !text-xs" value="" aria-label="Promover a titular no lugar de" onChange={(e) => e.target.value && act({ action: "driver.swap", a: d.id, b: Number(e.target.value) }, "Titular substituído")}>
                        <option value="">Substituir…</option>
                        {mine.filter((x) => x.role === "titular").map((x) => <option key={x.id} value={x.id}>no lugar de {x.name}</option>)}
                      </select>
                    )}
                  </li>
                ))}
                {mine.filter((d) => d.role === "titular").length < 2 && <li className="text-xs text-amber-400">⚠ Vaga de titular aberta — contrate em Pilotos.</li>}
              </ul>
              <div className="mt-3 flex gap-2">
                <Btn small onClick={() => setEdit(structuredClone(t))}>Editar</Btn>
                <Btn small onClick={() => setHistory(t)}>Histórico</Btn>
                <Btn small tone="danger" className="ml-auto" onClick={() => confirm(`Excluir ${t.name}? Os pilotos ficarão livres.`) && act({ action: "team.delete", id: t.id }, "Equipe excluída")}>Excluir</Btn>
              </div>
            </Card>
          );
        })}
      </div>
      {history && (
        <Modal title={`Histórico · ${history.name}`} onClose={() => setHistory(null)}>
          <table><thead><tr><th>Temporada / etapa</th><th>Corrida</th><th>Sprint</th><th>Pts</th></tr></thead>
            <tbody>
              {data.seasons.flatMap((se) => {
                const st = standings(data, se.id).teams.find((x) => x.id === history.id);
                return seasonRounds(data, se.id).filter((r) => st?.byRound[r.id]).map((r) => (
                  <tr key={r.id}><td>{se.year} · {data.circuits.find((c) => c.id === r.circuitId)?.name}</td><td>{st!.byRound[r.id].race}</td><td>{st!.byRound[r.id].sprint}</td><td>{st!.byRound[r.id].points}</td></tr>
                ));
              })}
            </tbody>
          </table>
          {!rounds.some((r) => table.find((x) => x.id === history.id)?.byRound[r.id]) && <p className="mt-2 text-sm text-gray-500">Resultados aparecem aqui após as corridas.</p>}
        </Modal>
      )}
      {edit && (
        <Modal title={edit.id ? "Editar equipe" : "Nova equipe"} onClose={() => setEdit(null)}>
          <form className="grid grid-cols-2 gap-3" onSubmit={async (e) => { e.preventDefault(); if (await act({ action: "team.save", team: edit }, "Equipe salva")) setEdit(null); }}>
            <Field label="Nome"><input required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="Sigla (até 4)"><input required maxLength={4} value={edit.shortName} onChange={(e) => setEdit({ ...edit, shortName: e.target.value })} /></Field>
            <Field label="Nacionalidade"><select value={edit.nationality} onChange={(e) => setEdit({ ...edit, nationality: e.target.value })}>{Object.entries(NATIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
            <Field label="Logotipo (imagem)"><input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setEdit({ ...edit, logo: await readImage(e.target.files[0]) })} /></Field>
            <Field label="Cor principal"><input type="color" value={edit.color} onChange={(e) => setEdit({ ...edit, color: e.target.value })} /></Field>
            <Field label="Cor secundária"><input type="color" value={edit.color2} onChange={(e) => setEdit({ ...edit, color2: e.target.value })} /></Field>
            {(Object.keys(PERF) as (keyof typeof PERF)[]).map((k) => (
              <Field key={k} label={`${PERF[k]}: ${edit.perf[k]}`}><input type="range" min={40} max={99} value={edit.perf[k]} onChange={(e) => setEdit({ ...edit, perf: { ...edit.perf, [k]: Number(e.target.value) } })} /></Field>
            ))}
            <Field label={`Eficiência nos boxes: ${edit.pitEfficiency}`}><input type="range" min={40} max={99} value={edit.pitEfficiency} onChange={(e) => setEdit({ ...edit, pitEfficiency: Number(e.target.value) })} /></Field>
            <div className="flex items-end gap-2">{logo({ ...edit, shortName: edit.shortName || "?" })}{edit.logo && <Btn small onClick={() => setEdit({ ...edit, logo: "" })}>Remover logo</Btn>}</div>
            <Btn type="submit" tone="primary" className="col-span-2">Salvar equipe</Btn>
          </form>
        </Modal>
      )}
    </div>
  );
}
