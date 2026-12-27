"use client";
import { useEffect, useRef, useState } from "react";
import type { GameEvent } from "@/engine/types";

const LEVEL = ["Informativo", "Médio", "Alto", "Crítico"];
export const LEVEL_COLOR = ["#6b7280", "#f59e0b", "#f97316", "#facc15"];

/** Faixa de transmissão: fila por prioridade; mensagens críticas/altas nunca são descartadas. */
export default function Narration({ events, seconds, skipping }: { events: GameEvent[]; seconds: number; skipping?: boolean }) {
  const seen = useRef<number | null>(null);
  const queue = useRef<GameEvent[]>([]);
  const [current, setCurrent] = useState<GameEvent | null>(null);
  const [leaving, setLeaving] = useState(false);
  const lastId = events.length ? events[events.length - 1].id : 0;

  useEffect(() => {
    if (seen.current == null) seen.current = events.length <= 2 ? 0 : lastId; // não repete o passado ao retomar
    if (lastId < seen.current) { seen.current = 0; queue.current = []; setCurrent(null); }
    if (skipping) { queue.current = []; setCurrent(null); return; }
    let fresh = events.filter((e) => e.id > seen.current!);
    if (!fresh.length) return;
    seen.current = lastId;
    // depois de um salto na simulação, narra apenas os momentos decisivos mais recentes
    if (fresh.length > 25) fresh = fresh.filter((e) => e.priority === 3).slice(-3);
    for (const e of fresh) if (!queue.current.some((q) => q.text === e.text)) queue.current.push(e);
    queue.current.sort((a, b) => b.priority - a.priority || a.id - b.id);
    if (queue.current.length > 3) queue.current = queue.current.filter((e) => e.priority > 0);
    if (queue.current.length > 7) queue.current = queue.current.filter((e) => e.priority > 1);
    const top = queue.current[0];
    if (top && (!current || (top.priority === 3 && current.priority < 3))) {
      queue.current.shift();
      if (current && current.priority === 2) queue.current.push(current);
      setLeaving(false);
      setCurrent(top);
    }
  }, [lastId, events, current, skipping]);

  useEffect(() => {
    if (!current) return;
    const backlog = queue.current.length;
    const ms = Math.max(1.6, backlog > 4 ? seconds * 0.35 : backlog > 1 ? seconds * 0.55 : seconds) * 1000;
    const a = setTimeout(() => setLeaving(true), ms - 250);
    const b = setTimeout(() => { setLeaving(false); setCurrent(queue.current.shift() ?? null); }, ms);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [current, seconds]);

  if (!current) return null;
  const edge = current.priority === 3 ? "#facc15" : current.color;
  return (
    <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 flex justify-center">
      <div key={current.id} role="status" className={`flex w-full max-w-2xl items-center gap-3 rounded-xl border border-line bg-black/90 p-3 shadow-2xl ${leaving ? "narr-out" : "narr-in"}`} style={{ borderLeft: `6px solid ${edge}` }}>
        <span className="text-3xl">{current.icon}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 text-[10px] font-bold uppercase tracking-widest">
            <span className="rounded px-1.5 text-white" style={{ background: LEVEL_COLOR[current.priority] }}>{current.title}</span>
            <span className="text-gray-300">{current.drivers.join(" × ")}</span>
            {current.team && <span style={{ color: current.color }}>{current.team}</span>}
            <span className="ml-auto text-gray-500">Volta {current.lap} · {LEVEL[current.priority]}</span>
          </div>
          <p className="text-sm font-bold leading-snug sm:text-base">{current.text}</p>
        </div>
      </div>
    </div>
  );
}

export function EventLog({ events }: { events: GameEvent[] }) {
  const [min, setMin] = useState(1);
  const list = events.filter((e) => e.priority >= min).slice(-120).reverse();
  return (
    <div>
      <div className="mb-2 flex gap-1">
        {LEVEL.map((l, i) => (
          <button key={l} onClick={() => setMin(i)} className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${min === i ? "bg-white text-black" : "bg-panel2 text-gray-400"}`}>{i === 0 ? "Tudo" : `${l}+`}</button>
        ))}
      </div>
      <ul className="space-y-1">
        {list.map((e) => (
          <li key={e.id} className="rounded bg-panel2 px-2 py-1 text-xs" style={{ borderLeft: `3px solid ${LEVEL_COLOR[e.priority]}` }}>
            <span className="mr-1">{e.icon}</span><b className="text-gray-500">V{e.lap}</b> {e.text}
          </li>
        ))}
        {!list.length && <li className="text-xs text-gray-500">Sem acontecimentos neste nível.</li>}
      </ul>
    </div>
  );
}
