"use client";
import Link from "next/link";
import { useState } from "react";
import { useGame } from "./Shell";
import LiveSession from "./LiveSession";
import Results from "./Results";
import TrackMap from "./TrackMap";
import { Btn, Card, Empty, Header } from "./ui";
import { activeSeason, findSession, isRace, nextEvent, roundDone, seasonRounds, SESSION_LABEL, weekend } from "@/lib/game";
import type { SessionType } from "@/engine/types";
import { INITIAL_WEATHER, type InitialWeather } from "@/engine/core";

export default function Weekend({ mode }: { mode: "quali" | "race" }) {
  const { data, act } = useGame();
  const season = activeSeason(data);
  const rounds = season ? seasonRounds(data, season.id) : [];
  const next = nextEvent(data);
  const [roundId, setRoundId] = useState<number | null>(() => next?.round.id ?? rounds.at(-1)?.id ?? null);
  const [picked, setPicked] = useState<SessionType | null>(null);
  const [live, setLive] = useState<string>("");
  const [gen, setGen] = useState(0);
  const title = mode === "race" ? "Corrida" : "Classificação e treinos";
  const round = rounds.find((r) => r.id === roundId) ?? next?.round ?? rounds.at(-1);
  const circuit = round && data.circuits.find((c) => c.id === round.circuitId);
  if (!season || !round || !circuit) return <><Header title={title} /><Empty>Nenhuma etapa no calendário. <Link className="text-yellow-400 underline" href="/dashboard/calendario">Montar calendário</Link></Empty></>;

  const all = weekend(round.sprint);
  const mine = all.filter((t) => (mode === "race" ? isRace(t) : !isRace(t)));
  const done = (t: SessionType) => findSession(data, round.id, t)?.status === "done";
  const prevPending = rounds.filter((r) => r.position < round.position && !roundDone(data, r));
  const playable = (t: SessionType) => !done(t) && !prevPending.length && all.slice(0, all.indexOf(t)).every(done);
  const auto = mine.find(playable) ?? [...mine].reverse().find(done) ?? mine[0];
  const type = picked && mine.includes(picked) ? picked : auto;
  const key = `${round.id}-${type}`;
  const row = findSession(data, round.id, type);
  const isPlayable = playable(type);
  // mantém a transmissão aberta depois da bandeirada
  if (isPlayable && live !== key) { setLive(key); setPicked(type); }
  const showLive = isPlayable || (live === key && !!row);
  const blocker = all.slice(0, all.indexOf(type)).find((t) => !done(t));
  const lastDone = [...all].reverse().find(done);
  const laterStarted = data.sessions.some((s) => rounds.some((r) => r.id === s.roundId && r.position > round.position));

  return (
    <div>
      <Header title={title} sub={`${circuit.flag} Etapa ${round.position} · ${circuit.name} · ${round.sprint ? "Fim de semana Sprint" : "Formato tradicional"} · clima: ${INITIAL_WEATHER[round.weather as InitialWeather]}`}>
        <select className="!w-64" value={round.id} onChange={(e) => { setRoundId(Number(e.target.value)); setPicked(null); }}>
          {rounds.map((r) => <option key={r.id} value={r.id}>{r.position}. {data.circuits.find((c) => c.id === r.circuitId)?.name}{roundDone(data, r) ? " ✓" : ""}</option>)}
        </select>
      </Header>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {all.map((t) => {
          const here = mine.includes(t);
          const label = `${done(t) ? "✓ " : playable(t) ? "● " : "🔒 "}${SESSION_LABEL[t]}`;
          return here ? <Btn key={t} tone={t === type ? "primary" : "ghost"} onClick={() => setPicked(t)}>{label}</Btn> : (
            <Link key={t} href={mode === "race" ? "/dashboard/classificacao" : "/dashboard/corrida"} className="rounded-lg border border-dashed border-line px-3 py-2 text-sm font-bold text-gray-500 hover:text-white">{label}</Link>
          );
        })}
      </div>

      {showLive && <LiveSession key={`${key}-${gen}`} round={round} type={type} circuit={circuit} />}
      {!showLive && !row?.results && (
        <Card>
          <div className="grid items-center gap-4 md:grid-cols-2">
            <TrackMap path={circuit.path} className="mx-auto max-h-72 w-full" />
            <div className="text-sm">
              <h2 className="text-lg font-black">🔒 {SESSION_LABEL[type]} ainda bloqueada</h2>
              {prevPending.length > 0 ? <p className="text-gray-400">Há {prevPending.length} etapa(s) anterior(es) sem corrida concluída.</p> : blocker && <p className="text-gray-400">Conclua primeiro: <b className="text-white">{SESSION_LABEL[blocker]}</b></p>}
              {!prevPending.length && blocker && (mode === "race") !== isRace(blocker) && <Link className="mt-3 inline-block rounded-lg bg-f1 px-4 py-2 font-bold" href={mode === "race" ? "/dashboard/classificacao" : "/dashboard/corrida"}>Ir para {SESSION_LABEL[blocker]}</Link>}
            </div>
          </div>
        </Card>
      )}
      {row?.status === "done" && (
        <Card className="mt-3" title={`Resultado · ${SESSION_LABEL[type]}`} right={
          type === lastDone && !laterStarted ? <Btn small tone="danger" onClick={async () => { if (confirm("Apagar este resultado e disputar a sessão novamente?")) { setLive(""); if (await act({ action: "session.reset", roundId: round.id, type })) setGen((g) => g + 1); } }}>Refazer sessão</Btn> : undefined
        }>
          <Results row={row} settings={data.settings} />
        </Card>
      )}
    </div>
  );
}
