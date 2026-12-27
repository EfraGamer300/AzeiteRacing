"use client";
import Link from "next/link";
import { useGame } from "@/components/Shell";
import TrackMap from "@/components/TrackMap";
import { Bar, Card, Empty, Header } from "@/components/ui";
import { activeSeason, entrants, findSession, nextEvent, roundDone, seasonRounds, SESSION_LABEL, standings, weekend } from "@/lib/game";

export default function Dashboard() {
  const { data } = useGame();
  const season = activeSeason(data);
  const rounds = season ? seasonRounds(data, season.id) : [];
  const ev = nextEvent(data);
  const table = season ? standings(data, season.id) : null;
  const finished = rounds.filter((r) => roundDone(data, r));
  const lastRound = finished.at(-1);
  const last = lastRound && findSession(data, lastRound.id, "RACE");
  const cName = (id?: number) => data.circuits.find((c) => c.id === id)?.name ?? "—";

  return (
    <div>
      <Header title="Dashboard" sub="Sua categoria, do treino livre à bandeirada." />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Equipes", data.teams.length, "/equipes"], ["Carros no grid", entrants(data).length, "/admin"], ["Circuitos", data.circuits.length, "/circuitos"], ["Etapas concluídas", `${finished.length}/${rounds.length}`, "/calendario"]].map(([l, v, h]) => (
          <Link key={l as string} href={h as string} className="rounded-xl border border-line bg-panel p-4 transition hover:border-f1">
            <div className="text-xs uppercase tracking-widest text-gray-500">{l}</div><div className="text-3xl font-black italic">{v}</div>
          </Link>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Próximo evento" className="lg:col-span-2">
          {ev ? (
            <div className="grid items-center gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-gray-400">Etapa {ev.index} de {ev.total} · {new Date(ev.round.date + "T12:00").toLocaleDateString("pt-BR")}</p>
                <h2 className="text-3xl font-black uppercase italic">{ev.circuit.flag} {ev.circuit.country}</h2>
                <p>{ev.circuit.name}</p>
                <p className="mt-1 text-sm text-gray-400">{ev.circuit.lengthKm} km · {ev.round.laps} voltas · {ev.round.sprint ? "Sprint" : "Tradicional"}</p>
                <div className="my-3 flex flex-wrap gap-1 text-xs">{weekend(ev.round.sprint).map((t) => <span key={t} className={`rounded px-2 py-1 ${findSession(data, ev.round.id, t)?.status === "done" ? "bg-emerald-900" : t === ev.type ? "bg-f1 font-bold" : "bg-panel2 text-gray-400"}`}>{SESSION_LABEL[t]}</span>)}</div>
                <Link href={ev.type === "RACE" || ev.type === "SPRINT" ? "/corrida" : "/classificacao"} className="inline-block rounded-lg bg-f1 px-5 py-2 font-black uppercase italic hover:brightness-110">Ir para a pista →</Link>
              </div>
              <TrackMap path={ev.circuit.path} className="max-h-64 w-full" />
            </div>
          ) : <Empty>{rounds.length ? "🏆 Temporada encerrada! Veja os campeões ou crie uma nova temporada." : "Calendário vazio."} <Link href="/temporada" className="text-red-400 underline">Temporada</Link></Empty>}
        </Card>
        <Card title={lastRound ? `Último GP · ${cName(lastRound.circuitId)}` : "Último GP"}>
          {last?.results ? (
            <ol className="space-y-1 text-sm">{last.results.slice(0, 6).map((r) => <li key={r.driverId} className="flex gap-2"><b className="w-5">{r.pos}</b><span><Bar color={r.color} />{r.driverName}</span><span className="ml-auto text-gray-500">{r.pos === 1 ? "Vencedor" : r.gap}</span></li>)}</ol>
          ) : <p className="text-sm text-gray-500">Nenhuma corrida disputada ainda.</p>}
        </Card>
        {table && ([["Campeonato de pilotos", table.drivers, "/campeonato/pilotos"], ["Construtores", table.teams, "/campeonato/construtores"]] as const).map(([title, list, href]) => (
          <Card key={title} title={title} right={<Link href={href} className="text-xs text-red-400">ver tudo →</Link>}>
            <ol className="space-y-1 text-sm">{list.slice(0, 5).map((x, i) => <li key={x.id} className="flex gap-2"><b className="w-5">{i + 1}</b><span><Bar color={x.color} />{x.name}</span><b className="ml-auto">{x.points}</b></li>)}</ol>
          </Card>
        ))}
        <Card title="Próximas etapas">
          <ul className="space-y-1 text-sm">
            {rounds.filter((r) => !roundDone(data, r)).slice(0, 5).map((r) => <li key={r.id} className="flex justify-between gap-2"><span>{data.circuits.find((c) => c.id === r.circuitId)?.flag} {cName(r.circuitId)}{r.sprint && <span className="ml-1 rounded bg-f1 px-1 text-[10px] font-bold">SPRINT</span>}</span><span className="text-gray-500">{new Date(r.date + "T12:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}</span></li>)}
          </ul>
        </Card>
      </div>
    </div>
  );
}
