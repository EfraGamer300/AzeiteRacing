"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { GameData } from "@/lib/game";
import { activeSeason, nextEvent, SESSION_LABEL } from "@/lib/game";

interface Store {
  data: GameData;
  refresh: () => Promise<void>;
  act: (body: Record<string, unknown>, ok?: string) => Promise<boolean>;
  notify: (msg: string, error?: boolean) => void;
}
const Ctx = createContext<Store | null>(null);
export const useGame = () => useContext(Ctx)!;

const NAV = [
  ["/", "Dashboard", "▦"], ["/temporada", "Temporada", "◷"], ["/calendario", "Calendário", "🗓"], ["/equipes", "Equipes", "⛨"], ["/pilotos", "Pilotos", "👤"],
  ["/circuitos", "Circuitos", "➰"], ["/classificacao", "Classificação", "⏱"], ["/corrida", "Corrida", "🏁"], ["/campeonato/pilotos", "Camp. Pilotos", "🏆"],
  ["/campeonato/construtores", "Construtores", "🛠"], ["/historico", "Histórico", "📊"], ["/admin", "Administração", "⚙"],
];

export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [data, setData] = useState<GameData | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ msg: string; error: boolean } | null>(null);
  const [open, setOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/data", { cache: "no-store" });
      if (!r.ok) throw new Error();
      setData(await r.json());
      setError("");
    } catch {
      setError("Não foi possível carregar os dados do jogo.");
    }
  }, []);
  useEffect(() => { void refresh(); }, [refresh, path]);

  const notify = useCallback((msg: string, err = false) => {
    setToast({ msg, error: err });
    setTimeout(() => setToast((t) => (t?.msg === msg ? null : t)), 4000);
  }, []);
  const act = useCallback(async (body: Record<string, unknown>, ok?: string) => {
    const r = await fetch("/api/action", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { notify(j.error ?? "Falha ao salvar", true); return false; }
    await refresh();
    if (ok) notify(ok);
    return true;
  }, [notify, refresh]);

  const ev = data ? nextEvent(data) : null;

  return (
    <div className="lg:flex">
      <aside className="border-b border-line bg-ink/95 lg:sticky lg:top-0 lg:h-screen lg:w-56 lg:shrink-0 lg:border-b-0 lg:border-r lg:overflow-y-auto">
        <div className="flex items-center justify-between p-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="rounded bg-f1 px-2 py-0.5 text-lg font-black italic">F1</span>
            <span className="text-sm font-bold uppercase leading-4 tracking-wide">Manager<br /><span className="text-gray-400">Simulator</span></span>
          </Link>
          <button className="rounded border border-line px-3 py-1 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        </div>
        <nav className={`${open ? "grid" : "hidden"} grid-cols-2 gap-1 px-2 pb-3 lg:flex lg:flex-col`}>
          {NAV.map(([href, label, icon]) => {
            const on = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg border-l-4 px-3 py-2 text-sm font-semibold transition ${on ? "border-f1 bg-panel2 text-white" : "border-transparent text-gray-400 hover:bg-panel hover:text-white"}`}>
                <span className="w-5 text-center">{icon}</span>{label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        {data && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-panel/60 px-4 py-2 text-xs text-gray-400 lg:px-6">
            <span className="font-bold uppercase tracking-widest">{activeSeason(data)?.name ?? "Sem temporada"} {activeSeason(data)?.year}</span>
            {ev && (
              <Link href={ev.type === "RACE" || ev.type === "SPRINT" ? "/corrida" : "/classificacao"} className="rounded-full bg-f1/15 px-3 py-1 font-semibold text-red-300 hover:bg-f1/30">
                Próximo: {ev.circuit?.flag} {ev.circuit?.name} · {SESSION_LABEL[ev.type]} →
              </Link>
            )}
          </div>
        )}
        <main className="p-4 lg:p-6">
          {data ? (
            <Ctx.Provider value={{ data, refresh, act, notify }}>{children}</Ctx.Provider>
          ) : (
            <div className="grid h-[60vh] place-items-center text-gray-400">
              {error ? <div className="text-center">{error}<br /><button className="mt-3 rounded bg-f1 px-4 py-2 font-bold text-white" onClick={refresh}>Tentar novamente</button></div> : <div className="animate-pulse text-lg font-bold uppercase tracking-widest">Aquecendo os pneus…</div>}
            </div>
          )}
        </main>
      </div>
      {toast && <div className={`fade-up fixed right-4 top-4 z-[100] max-w-sm rounded-lg border px-4 py-3 text-sm font-semibold shadow-xl ${toast.error ? "border-red-500 bg-red-950" : "border-emerald-500 bg-emerald-950"}`}>{toast.msg}</div>}
    </div>
  );
}
