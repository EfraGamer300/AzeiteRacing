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

  const stats = [
    { label: "Equipes", value: data.teams.length, href: "/dashboard/equipes", icon: "⛨", accent: "from-yellow-400/20 to-transparent", text: "text-yellow-300" },
    { label: "Carros no grid", value: entrants(data).length, href: "/dashboard/admin", icon: "🏎", accent: "from-sky-500/20 to-transparent", text: "text-sky-300" },
    { label: "Circuitos", value: data.circuits.length, href: "/dashboard/circuitos", icon: "➰", accent: "from-amber-500/20 to-transparent", text: "text-amber-300" },
    { label: "Etapas concluídas", value: `${finished.length}/${rounds.length}`, href: "/dashboard/calendario", icon: "🏁", accent: "from-emerald-500/20 to-transparent", text: "text-emerald-300" },
  ];

  return (
    <div>
      <Header title="Dashboard" sub="Sua categoria, do treino livre à bandeirada." />

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="group relative overflow-hidden rounded-2xl border border-line/80 bg-panel p-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-gray-600"
          >
            <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${s.accent} opacity-60 transition group-hover:opacity-100`} />
            <div className="relative flex items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">{s.label}</div>
                <div className="mt-1 text-3xl font-black italic leading-none md:text-4xl">{s.value}</div>
              </div>
              <span className={`grid h-9 w-9 place-items-center rounded-xl border border-white/5 bg-black/30 text-lg ${s.text}`}>{s.icon}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="fade-up relative overflow-hidden rounded-2xl border border-line/80 bg-gradient-to-br from-[#1f1a08] via-panel to-[#0c0f14] shadow-[0_25px_60px_-35px_rgba(0,0,0,1)] lg:col-span-2">
          <div className="checker absolute inset-x-0 top-0 h-2 opacity-50" />
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-f1/15 blur-3xl" />
          <div className="relative p-5 md:p-6">
            <div className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400">
              <span className="h-1 w-4 rounded-full bg-f1" />
              Próximo evento
            </div>
            {ev ? (
              <div className="grid items-center gap-5 sm:grid-cols-[1.15fr_1fr]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Etapa {ev.index} de {ev.total} · {new Date(ev.round.date + "T12:00").toLocaleDateString("pt-BR")}
                  </p>
                  <h2 className="mt-1 text-3xl font-black uppercase italic leading-none tracking-tight md:text-4xl">
                    <span className="mr-2">{ev.circuit.flag}</span>
                    {ev.circuit.country}
                  </h2>
                  <p className="mt-1.5 text-base font-semibold text-gray-300">{ev.circuit.name}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                    <span className="rounded-full border border-line bg-black/25 px-2.5 py-1 text-gray-300">{ev.circuit.lengthKm} km</span>
                    <span className="rounded-full border border-line bg-black/25 px-2.5 py-1 text-gray-300">{ev.round.laps} voltas</span>
                    <span className={`rounded-full px-2.5 py-1 font-bold ${ev.round.sprint ? "border border-amber-500/40 bg-amber-500/15 text-amber-300" : "border border-line bg-black/25 text-gray-300"}`}>
                      {ev.round.sprint ? "Formato Sprint" : "Formato Tradicional"}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
                    {weekend(ev.round.sprint).map((t) => (
                      <span
                        key={t}
                        className={`rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                          findSession(data, ev.round.id, t)?.status === "done"
                            ? "border-emerald-500/30 bg-emerald-950/50 text-emerald-300"
                            : t === ev.type
                              ? "border-f1/60 bg-f1 text-black shadow-[0_6px_18px_-6px_rgba(250,204,21,0.8)]"
                              : "border-line bg-panel2/60 text-gray-400"
                        }`}
                      >
                        {SESSION_LABEL[t]}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={ev.type === "RACE" || ev.type === "SPRINT" ? "/dashboard/corrida" : "/dashboard/classificacao"}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-yellow-300 to-amber-500 px-5 py-2.5 text-sm font-black uppercase italic tracking-wide text-black shadow-[0_10px_28px_-10px_rgba(250,204,21,0.85)] transition hover:-translate-y-0.5 hover:brightness-110"
                  >
                    Ir para a pista <span>→</span>
                  </Link>
                </div>
                <div className="relative rounded-2xl border border-line/70 bg-black/30 p-3">
                  <TrackMap path={ev.circuit.path} className="max-h-64 w-full" />
                </div>
              </div>
            ) : (
              <Empty>
                {rounds.length ? "🏆 Temporada encerrada! Veja os campeões ou crie uma nova temporada." : "Calendário vazio."}{" "}
                <Link href="/dashboard/temporada" className="text-yellow-400 underline">Temporada</Link>
              </Empty>
            )}
          </div>
        </section>

        <Card title={lastRound ? `Último GP · ${cName(lastRound.circuitId)}` : "Último GP"}>
          {last?.results ? (
            <ol className="space-y-1 text-sm">
              {last.results.slice(0, 6).map((r) => (
                <li key={r.driverId} className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition hover:bg-white/[0.03]">
                  <b className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-black ${r.pos === 1 ? "bg-amber-400/20 text-amber-300" : r.pos <= 3 ? "bg-gray-300/10 text-gray-200" : "bg-panel2 text-gray-500"}`}>
                    {r.pos}
                  </b>
                  <span className="min-w-0 truncate"><Bar color={r.color} />{r.driverName}</span>
                  <span className="ml-auto shrink-0 text-xs text-gray-500">{r.pos === 1 ? "Vencedor" : r.gap}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-gray-500">Nenhuma corrida disputada ainda.</p>
          )}
        </Card>

        {table &&
          ([["Campeonato de pilotos", table.drivers, "/dashboard/campeonato/pilotos"], ["Construtores", table.teams, "/dashboard/campeonato/construtores"]] as const).map(
            ([title, list, href]) => (
              <Card key={title} title={title} right={<Link href={href} className="text-xs font-semibold text-yellow-400 transition hover:text-yellow-300">ver tudo →</Link>}>
                <ol className="space-y-1 text-sm">
                  {list.slice(0, 5).map((x, i) => (
                    <li key={x.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition hover:bg-white/[0.03]">
                      <b className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-black ${i === 0 ? "bg-amber-400/20 text-amber-300" : i < 3 ? "bg-gray-300/10 text-gray-200" : "bg-panel2 text-gray-500"}`}>
                        {i + 1}
                      </b>
                      <span className="min-w-0 truncate"><Bar color={x.color} />{x.name}</span>
                      <b className="ml-auto tabular-nums text-gray-200">{x.points}</b>
                    </li>
                  ))}
                </ol>
              </Card>
            ),
          )}

        <Card title="Próximas etapas">
          <ul className="space-y-1 text-sm">
            {rounds
              .filter((r) => !roundDone(data, r))
              .slice(0, 5)
              .map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition hover:bg-white/[0.03]">
                  <span className="flex min-w-0 items-center gap-1.5 truncate">
                    <span>{data.circuits.find((c) => c.id === r.circuitId)?.flag}</span>
                    <span className="truncate">{cName(r.circuitId)}</span>
                    {r.sprint && <span className="shrink-0 rounded bg-f1/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-black">Sprint</span>}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-gray-500">
                    {new Date(r.date + "T12:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                  </span>
                </li>
              ))}
            {!rounds.filter((r) => !roundDone(data, r)).length && <li className="text-gray-500">Nenhuma etapa restante.</li>}
          </ul>
        </Card>
      </div>
    </div>
  );
}
