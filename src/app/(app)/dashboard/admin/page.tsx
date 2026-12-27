"use client";
import Link from "next/link";
import { useState } from "react";
import { useGame } from "@/components/Shell";
import { Bar, Btn, Card, Field, Header } from "@/components/ui";
import { DEFAULT_SETTINGS, FAILURE_LABEL, type FailureKind, type SimSettings } from "@/engine/types";
import { entrants } from "@/lib/game";

export default function Admin() {
  const { data, act } = useGame();
  const [s, setS] = useState<SimSettings>(() => structuredClone(data.settings));
  const [race, setRace] = useState(data.settings.pointsRace.join(", "));
  const [sprint, setSprint] = useState(data.settings.pointsSprint.join(", "));
  const parse = (t: string) => t.split(/[,; ]+/).filter(Boolean).map((x) => Math.max(0, Number(x) || 0));
  const num = (k: "maxCars" | "fastestLapPoint" | "pitBase" | "repairTime" | "vscSeconds" | "narrationSeconds", label: string, step = 1, min = 0) => (
    <Field label={label}><input type="number" step={step} min={min} value={s[k]} onChange={(e) => setS({ ...s, [k]: Math.max(min, Number(e.target.value)) })} /></Field>
  );
  const range = (value: number, onChange: (v: number) => void, label: string, max: number, step: number, fmt: (v: number) => string) => (
    <Field label={`${label}: ${fmt(value)}`}><input type="range" min={0} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></Field>
  );
  const save = () => act({ action: "settings.save", data: { ...s, pointsRace: parse(race), pointsSprint: parse(sprint) } }, "Configurações salvas");
  const onGrid = new Set(entrants(data).map((e) => e.id));

  return (
    <div>
      <Header title="Administração" sub="Regras da categoria e parâmetros do motor. Valem para as próximas sessões iniciadas.">
        <Btn onClick={() => { setS(structuredClone(DEFAULT_SETTINGS)); setRace(DEFAULT_SETTINGS.pointsRace.join(", ")); setSprint(DEFAULT_SETTINGS.pointsSprint.join(", ")); }}>Valores padrão</Btn>
        <Btn tone="primary" onClick={save}>Salvar configurações</Btn>
      </Header>
      <div className="mb-4 grid grid-cols-2 gap-2 text-sm font-bold md:grid-cols-4">
        {[["/dashboard/equipes", "Equipes"], ["/dashboard/pilotos", "Pilotos e contratos"], ["/dashboard/circuitos", "Circuitos"], ["/dashboard/calendario", "Calendário e Sprints"], ["/dashboard/temporada", "Reiniciar temporadas"], ["/dashboard/corrida", "SC, VSC e bandeiras (ao vivo)"], ["/dashboard/historico", "Resultados e penalidades"], ["/dashboard/classificacao", "Sessões de classificação"]].map(([h, l]) => (
          <Link key={h} href={h} className="rounded-lg border border-line bg-panel p-3 hover:border-f1">{l} →</Link>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Pontuação">
          <div className="space-y-3">
            <Field label="Corrida principal (1º, 2º, …)"><input value={race} onChange={(e) => setRace(e.target.value)} /></Field>
            <Field label="Corrida Sprint"><input value={sprint} onChange={(e) => setSprint(e.target.value)} /></Field>
            {num("fastestLapPoint", "Ponto(s) pela volta mais rápida (top 10)")}
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.twoCompoundRule} onChange={(e) => setS({ ...s, twoCompoundRule: e.target.checked })} />Exigir dois compostos em corrida seca (+30s)</label>
          </div>
        </Card>
        <Card title="Incidentes, SC e clima">
          <div className="grid grid-cols-2 gap-3">
            {range(s.incidentRate, (v) => setS({ ...s, incidentRate: v }), "Erros de pilotagem", 4, 0.25, (v) => `${v}×`)}
            {range(s.collisionRate, (v) => setS({ ...s, collisionRate: v }), "Colisões", 4, 0.25, (v) => `${v}×`)}
            {range(s.punctureRate, (v) => setS({ ...s, punctureRate: v }), "Furos de pneu", 4, 0.25, (v) => `${v}×`)}
            {range(s.scFrequency, (v) => setS({ ...s, scFrequency: v }), "Tendência a Safety Car", 1.5, 0.1, (v) => `${v.toFixed(1)}×`)}
            {range(s.weatherChange, (v) => setS({ ...s, weatherChange: v }), "Instabilidade do clima", 3, 0.25, (v) => `${v}×`)}
            {num("vscSeconds", "Duração média do VSC (s)", 5, 10)}
            <label className="col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={s.autoRedFlag} onChange={(e) => setS({ ...s, autoRedFlag: e.target.checked })} />Bandeira vermelha automática em acidentes graves ou temporal</label>
          </div>
        </Card>
        <Card title="Falhas mecânicas (probabilidade por carro, por corrida)">
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(s.failures) as FailureKind[]).map((k) => <div key={k}>{range(s.failures[k], (v) => setS({ ...s, failures: { ...s.failures, [k]: v } }), FAILURE_LABEL[k], 0.2, 0.002, (v) => `${(v * 100).toFixed(1)}%`)}</div>)}
          </div>
        </Card>
        <Card title="Boxes e transmissão">
          <div className="grid grid-cols-2 gap-3">
            {num("pitBase", "Tempo-base de parada (s)", 0.1, 1)}
            {num("repairTime", "Tempo de reparo (s)", 0.5, 0)}
            {range(s.pitErrorProb, (v) => setS({ ...s, pitErrorProb: v }), "Probabilidade de erro na parada", 0.5, 0.01, (v) => `${Math.round(v * 100)}%`)}
            {num("narrationSeconds", "Duração da narração (s)", 1, 2)}
            <p className="col-span-2 text-xs text-gray-500">A eficiência de cada equipe é ajustada na tela Equipes.</p>
          </div>
        </Card>
        <Card title={`Grid · ${onGrid.size} carros participantes`} className="xl:col-span-2">
          <div className="mb-3 max-w-xs">{num("maxCars", "Máximo de carros (0 = todos os titulares)")}</div>
          <p className="mb-2 text-xs text-gray-500">Altere equipe, número e quem é titular. As posições de largada vêm da classificação e podem ser reordenadas manualmente na tela da corrida antes da largada.</p>
          <div className="max-h-96 overflow-auto">
            <table><thead><tr><th>Piloto</th><th>Nº</th><th>Equipe</th><th>Função</th><th>No grid</th></tr></thead>
              <tbody>{data.drivers.map((d) => {
                const t = data.teams.find((t) => t.id === d.teamId);
                const saveD = (patch: object) => act({ action: "driver.save", driver: { ...d, ...patch } });
                return (
                  <tr key={d.id}><td><Bar color={t?.color ?? "#555"} />{d.name}</td>
                    <td><input type="number" className="!w-20" defaultValue={d.number} key={d.number} onBlur={(e) => Number(e.target.value) !== d.number && saveD({ number: Number(e.target.value) })} /></td>
                    <td><select className="!w-44" value={d.teamId ?? ""} onChange={(e) => saveD({ teamId: e.target.value ? Number(e.target.value) : null, role: "reserva" })}><option value="">Sem equipe</option>{data.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></td>
                    <td><select className="!w-28" value={d.role} disabled={!d.teamId} onChange={(e) => saveD({ role: e.target.value })}>{d.teamId ? <><option value="titular">Titular</option><option value="reserva">Reserva</option></> : <option value="livre">Livre</option>}</select></td>
                    <td>{onGrid.has(d.id) ? "✓" : "—"}</td></tr>
                );
              })}</tbody>
            </table>
          </div>
        </Card>
        <Card title="Zona de risco" className="xl:col-span-2">
          <div className="flex flex-wrap gap-2">
            <Btn tone="danger" onClick={() => confirm("Apagar TODAS as equipes e pilotos para montar a categoria do zero?") && act({ action: "universe.clear" }, "Categoria esvaziada")}>Começar categoria do zero</Btn>
            <Btn onClick={() => confirm("Substituir equipes e pilotos atuais pelo grid inicial de exemplo?") && act({ action: "universe.restore" }, "Grid de exemplo restaurado")}>Restaurar grid de exemplo</Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}
