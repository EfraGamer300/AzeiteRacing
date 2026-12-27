"use client";
import { useState } from "react";
import { useGame } from "@/components/Shell";
import TrackMap from "@/components/TrackMap";
import { Btn, Card, Field, Header, Modal } from "@/components/ui";
import { fmtTime } from "@/engine/core";
import type { CircuitData, Traits } from "@/engine/types";
import { isRace, type Circuit } from "@/lib/game";

type Draft = CircuitData & { id?: number };
const TRAITS: Record<keyof Traits, [string, number, number]> = {
  overtaking: ["Facilidade de ultrapassagem", 0, 1], tyreWear: ["Desgaste de pneus", 0.4, 1.6], rainChance: ["Chance de chuva", 0, 1],
  safetyCar: ["Risco de incidentes", 0, 1], power: ["Peso do motor", 0, 1],
};
const blank = (): Draft => ({ name: "", country: "", flag: "🏁", lengthKm: 5, corners: 14, laps: 55, lapRecordMs: 85000, lapRecordHolder: "", path: [], description: "", traits: { overtaking: 0.5, tyreWear: 1, rainChance: 0.2, safetyCar: 0.4, power: 0.5 } });

export default function Circuits() {
  const { data, act } = useGame();
  const [edit, setEdit] = useState<Draft | null>(null);
  const [view, setView] = useState<Circuit | null>(null);
  const history = (id: number) => data.sessions.filter((s) => s.status === "done" && isRace(s.type) && data.rounds.find((r) => r.id === s.roundId)?.circuitId === id);
  const gameRecord = (id: number) => {
    let best: { t: number; name: string } | null = null;
    for (const s of history(id)) for (const r of s.results ?? []) if (r.bestLap && (!best || r.bestLap < best.t)) best = { t: r.bestLap, name: r.driverName };
    return best as { t: number; name: string } | null;
  };

  return (
    <div>
      <Header title="Circuitos" sub="Traçados com geometria real (dados: bacinger/f1-circuits, licença MIT).">
        <Btn onClick={() => act({ action: "circuit.restore" }, "Circuitos reais restaurados")}>Restaurar circuitos reais</Btn>
        <Btn tone="primary" onClick={() => setEdit(blank())}>+ Novo circuito</Btn>
      </Header>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {data.circuits.map((c) => (
          <Card key={c.id} className="!p-3">
            <button className="w-full" onClick={() => setView(c)} aria-label={`Detalhes de ${c.name}`}><TrackMap path={c.path} className="h-40 w-full" /></button>
            <h2 className="mt-2 font-black uppercase italic">{c.flag} {c.name}</h2>
            <p className="text-xs text-gray-400">{c.country} · {c.lengthKm} km · {c.corners} curvas · {c.laps} voltas</p>
            <p className="text-xs text-gray-500">Recorde: {c.lapRecordMs ? `${fmtTime(c.lapRecordMs / 1000)} ${c.lapRecordHolder}` : "—"}</p>
            <div className="mt-2 flex gap-1"><Btn small onClick={() => setView(c)}>Detalhes</Btn><Btn small onClick={() => setEdit(structuredClone(c))}>Editar</Btn>
              <Btn small tone="danger" className="ml-auto" onClick={() => confirm(`Remover ${c.name}?`) && act({ action: "circuit.delete", id: c.id }, "Circuito removido")}>Remover</Btn></div>
          </Card>
        ))}
      </div>
      {view && (
        <Modal wide title={`${view.flag} ${view.name}`} onClose={() => setView(null)}>
          <div className="grid gap-4 md:grid-cols-2">
            <TrackMap path={view.path} className="max-h-96 w-full" />
            <div className="text-sm">
              <p className="mb-2 text-gray-300">{view.description}</p>
              <p>{view.country} · {view.lengthKm} km · {view.corners} curvas · {view.laps} voltas · {(view.lengthKm * view.laps).toFixed(1)} km de prova</p>
              <p>Recorde de referência: <b>{fmtTime(view.lapRecordMs / 1000)}</b> {view.lapRecordHolder}</p>
              <p>Recorde no jogo: <b>{gameRecord(view.id) ? `${fmtTime(gameRecord(view.id)!.t)} ${gameRecord(view.id)!.name}` : "—"}</b></p>
              <div className="my-3 space-y-1">{(Object.keys(TRAITS) as (keyof Traits)[]).map((k) => <div key={k} className="flex items-center gap-2 text-xs"><span className="w-44 text-gray-400">{TRAITS[k][0]}</span><div className="h-1.5 flex-1 rounded bg-panel2"><div className="h-full rounded bg-f1" style={{ width: `${(view.traits[k] / TRAITS[k][2]) * 100}%` }} /></div></div>)}</div>
              <h3 className="font-bold uppercase text-gray-400">Histórico</h3>
              {history(view.id).map((s) => { const r = data.rounds.find((x) => x.id === s.roundId)!; return <p key={s.id}>{data.seasons.find((x) => x.id === r.seasonId)?.year} {s.type === "SPRINT" ? "(Sprint)" : ""}: {s.results?.slice(0, 3).map((x, i) => `${i + 1}º ${x.driverName}`).join(" · ")}</p>; })}
              {!history(view.id).length && <p className="text-gray-500">Sem corridas disputadas aqui.</p>}
            </div>
          </div>
        </Modal>
      )}
      {edit && <Editor edit={edit} setEdit={setEdit} />}
    </div>
  );
}

function Editor({ edit, setEdit }: { edit: Draft; setEdit: (d: Draft | null) => void }) {
  const { act, notify } = useGame();
  const [text, setText] = useState("");
  const [drawing, setDrawing] = useState(!edit.path.length);
  const importPath = () => {
    try {
      const j = JSON.parse(text);
      const geo: number[][] = j.features?.[0]?.geometry?.coordinates ?? j.geometry?.coordinates ?? j.coordinates ?? j;
      if (!Array.isArray(geo) || geo.length < 8 || !geo.every((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]))) throw new Error();
      const isGeo = geo.every((p) => Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90);
      const [a] = geo;
      const path = isGeo ? geo.map((p) => [(p[0] - a[0]) * 111320 * Math.cos((a[1] * Math.PI) / 180), -(p[1] - a[1]) * 110540]) : geo;
      setEdit({ ...edit, path: path.map((p) => [Math.round(p[0]), Math.round(p[1])]) });
      setDrawing(false);
    } catch { notify("Formato inválido. Use GeoJSON ou [[x,y], …] com ao menos 8 pontos.", true); }
  };
  const num = (k: "lengthKm" | "corners" | "laps", label: string) => <Field label={label}><input type="number" step="any" value={edit[k]} onChange={(e) => setEdit({ ...edit, [k]: Number(e.target.value) })} /></Field>;

  return (
    <Modal wide title={edit.id ? "Editar circuito" : "Novo circuito"} onClose={() => setEdit(null)}>
      <form className="grid gap-4 md:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); if (await act({ action: "circuit.save", circuit: edit }, "Circuito salvo")) setEdit(null); }}>
        <div className="grid grid-cols-2 content-start gap-2">
          <Field label="Nome"><input required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label="País"><input required value={edit.country} onChange={(e) => setEdit({ ...edit, country: e.target.value })} /></Field>
          <Field label="Bandeira (emoji)"><input value={edit.flag} onChange={(e) => setEdit({ ...edit, flag: e.target.value })} /></Field>
          {num("lengthKm", "Extensão (km)")}{num("corners", "Curvas")}{num("laps", "Voltas")}
          <Field label="Recorde (segundos)"><input type="number" step="0.001" value={edit.lapRecordMs / 1000} onChange={(e) => setEdit({ ...edit, lapRecordMs: Math.round(Number(e.target.value) * 1000) })} /></Field>
          <Field label="Dono do recorde"><input value={edit.lapRecordHolder} onChange={(e) => setEdit({ ...edit, lapRecordHolder: e.target.value })} /></Field>
          <div className="col-span-2"><Field label="Características"><textarea rows={2} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field></div>
          {(Object.keys(TRAITS) as (keyof Traits)[]).map((k) => <Field key={k} label={`${TRAITS[k][0]}: ${edit.traits[k].toFixed(2)}`}><input type="range" min={TRAITS[k][1]} max={TRAITS[k][2]} step={0.05} value={edit.traits[k]} onChange={(e) => setEdit({ ...edit, traits: { ...edit.traits, [k]: Number(e.target.value) } })} /></Field>)}
        </div>
        <div className="space-y-2">
          {drawing ? (
            <svg viewBox="0 0 2000 1500" className="w-full cursor-crosshair rounded border border-line bg-black" onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setEdit({ ...edit, path: [...edit.path, [Math.round(((e.clientX - r.left) / r.width) * 2000), Math.round(((e.clientY - r.top) / r.height) * 1500)]] });
            }}>
              <polyline points={edit.path.map((p) => p.join(",")).join(" ")} fill="none" stroke="#fff" strokeWidth={14} />
              {edit.path.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={18} fill={i ? "#9ca3af" : "#e10600"} />)}
            </svg>
          ) : edit.path.length >= 8 && <TrackMap path={edit.path} className="h-64 w-full rounded border border-line bg-black" />}
          <p className="text-xs text-gray-500">{edit.path.length} pontos · o ponto vermelho é a linha de largada.{drawing && " Clique para desenhar a pista em sequência."}</p>
          <div className="flex flex-wrap gap-1">
            <Btn small onClick={() => { setEdit({ ...edit, path: [] }); setDrawing(true); }}>Desenhar do zero</Btn>
            <Btn small disabled={!edit.path.length} onClick={() => setEdit({ ...edit, path: edit.path.slice(0, -1) })}>Desfazer ponto</Btn>
            <Btn small disabled={edit.path.length < 8} onClick={() => setDrawing(!drawing)}>{drawing ? "Pré-visualizar" : "Editar pontos"}</Btn>
            <Btn small disabled={edit.path.length < 2} onClick={() => setEdit({ ...edit, path: [edit.path[0], ...edit.path.slice(1).reverse()] })}>Inverter sentido</Btn>
            <Btn small disabled={edit.path.length < 8} onClick={() => setEdit({ ...edit, path: [...edit.path.slice(3), ...edit.path.slice(0, 3)] })}>Mover largada ▶</Btn>
          </div>
          <Field label="Importar coordenadas reais (GeoJSON ou [[lon,lat], …])"><textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} /></Field>
          <Btn small disabled={!text} onClick={importPath}>Importar traçado</Btn>
        </div>
        <Btn type="submit" tone="primary" className="md:col-span-2" disabled={edit.path.length < 8}>Salvar circuito</Btn>
      </form>
    </Modal>
  );
}
