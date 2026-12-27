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

const NAV_GROUPS: { label: string; items: [string, string, string][] }[] = [
  {
    label: "Principal",
    items: [["/hub", "Menu principal", "⌂"]],
  },
  {
    label: "Corrida",
    items: [
      ["/dashboard", "Dashboard", "▦"],
      ["/dashboard/temporada", "Temporada", "◷"],
      ["/dashboard/calendario", "Calendário", "🗓"],
      ["/dashboard/classificacao", "Classificação", "⏱"],
      ["/dashboard/corrida", "Corrida", "🏁"],
      ["/dashboard/historico", "Histórico", "📊"],
    ],
  },
  {
    label: "Categoria",
    items: [
      ["/dashboard/equipes", "Equipes", "⛨"],
      ["/dashboard/pilotos", "Pilotos", "👤"],
      ["/dashboard/circuitos", "Circuitos", "➰"],
    ],
  },
  {
    label: "Campeonato",
    items: [
      ["/dashboard/campeonato/pilotos", "Camp. Pilotos", "🏆"],
      ["/dashboard/campeonato/construtores", "Construtores", "🛠"],
    ],
  },
  {
    label: "Sistema",
    items: [["/dashboard/admin", "Administração", "⚙"]],
  },
];

export default function Shell({ children, user }: { children: ReactNode; user: { name: string; email: string } }) {
  const path = usePathname();
  const [data, setData] = useState<GameData | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ msg: string; error: boolean } | null>(null);
  const [open, setOpen] = useState(false);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    window.location.href = "/";
  };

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
  const season = data ? activeSeason(data) : null;

  return (
    <div className="min-h-screen lg:flex">
      <aside className="relative z-40 border-b border-line/80 bg-ink/90 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-4 py-4 lg:py-5">
          <Link href="/hub" className="group flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-yellow-300 via-yellow-400 to-amber-500 text-lg font-black italic text-black shadow-[0_8px_20px_-6px_rgba(250,204,21,0.75)] transition group-hover:scale-105">
              <span className="absolute inset-x-0 top-0 h-1 checker opacity-60" />
              FA
            </span>
            <span className="text-[13px] font-bold uppercase leading-[1.05] tracking-wider">
              Manager
              <br />
              <span className="text-gray-500 group-hover:text-gray-400">Simulator</span>
            </span>
          </Link>
          <button
            className="grid h-9 w-9 place-items-center rounded-lg border border-line text-gray-300 transition hover:border-gray-500 hover:text-white lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>

        <nav className={`${open ? "flex" : "hidden"} flex-col gap-3 px-3 pb-4 lg:flex lg:pb-6`}>
          {NAV_GROUPS.map((g) => (
            <div key={g.label}>
              <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600">{g.label}</div>
              <div className="flex flex-col gap-0.5">
                {g.items.map(([href, label, icon]) => {
                  const on = href === "/dashboard" ? path === "/dashboard" : href === "/hub" ? false : path.startsWith(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-150 ${
                        on
                          ? "bg-gradient-to-r from-f1/25 via-f1/10 to-transparent text-white shadow-[inset_0_0_0_1px_rgba(250,204,21,0.35)]"
                          : "text-gray-400 hover:bg-panel hover:text-white"
                      }`}
                    >
                      <span
                        className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-f1 transition-all ${
                          on ? "opacity-100" : "opacity-0"
                        }`}
                      />
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-center text-[13px] transition ${
                          on ? "bg-f1/20 text-yellow-200" : "bg-panel2/60 text-gray-500 group-hover:text-gray-200"
                        }`}
                      >
                        {icon}
                      </span>
                      {label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-2 px-4 pb-5">
          <div className="rounded-xl border border-line/70 bg-panel/60 px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-600">Temporada ativa</div>
            <div className="mt-0.5 truncate text-sm font-bold text-gray-200">{season ? `${season.name} ${season.year}` : "—"}</div>
          </div>
          <div className="rounded-xl border border-line/70 bg-panel/60 px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-600">Conta</div>
            <div className="mt-0.5 truncate text-sm font-bold text-gray-200">{user.name}</div>
            <div className="truncate text-[11px] text-gray-500">{user.email}</div>
            <button
              type="button"
              onClick={logout}
              className="mt-2 w-full rounded-lg border border-line bg-panel2/80 px-2 py-1 text-xs font-bold text-gray-300 transition hover:border-yellow-400/60 hover:text-yellow-200"
            >
              Sair
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {data && (
          <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-line/70 bg-ink/75 px-4 py-2.5 text-xs backdrop-blur-xl lg:px-7">
            <span className="flex items-center gap-2 font-bold uppercase tracking-[0.16em] text-gray-300">
              <span className="h-2 w-2 rounded-full bg-f1 shadow-[0_0_10px_rgba(250,204,21,0.9)]" />
              {season?.name ?? "Sem temporada"} <span className="text-gray-600">·</span> {season?.year ?? "—"}
            </span>
            {ev && (
              <Link
                href={ev.type === "RACE" || ev.type === "SPRINT" ? "/dashboard/corrida" : "/dashboard/classificacao"}
                className="group flex items-center gap-2 rounded-full border border-f1/30 bg-f1/10 px-3 py-1 font-semibold text-yellow-200 transition hover:border-f1/60 hover:bg-f1/20 hover:text-yellow-100"
              >
                <span className="max-w-[52vw] truncate">
                  Próximo: {ev.circuit?.flag} {ev.circuit?.name} · {SESSION_LABEL[ev.type]}
                </span>
                <span className="transition group-hover:translate-x-0.5">→</span>
              </Link>
            )}
          </header>
        )}
        <main className="mx-auto w-full max-w-[1500px] p-4 lg:p-7 xl:p-8">
          {data ? (
            <Ctx.Provider value={{ data, refresh, act, notify }}>{children}</Ctx.Provider>
          ) : (
            <div className="grid h-[60vh] place-items-center text-gray-400">
              {error ? (
                <div className="rounded-2xl border border-line bg-panel/70 px-8 py-7 text-center">
                  <div className="mb-1 text-3xl">🔌</div>
                  {error}
                  <br />
                  <button className="mt-4 rounded-lg bg-gradient-to-b from-yellow-300 to-amber-500 px-5 py-2 font-bold text-black shadow-lg transition hover:brightness-110" onClick={refresh}>
                    Tentar novamente
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <span className="spin-slow h-10 w-10 rounded-full border-2 border-line border-t-f1" />
                  <span className="animate-pulse text-sm font-bold uppercase tracking-[0.25em] text-gray-500">Aquecendo os pneus…</span>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {toast && (
        <div
          className={`toast-in fixed right-4 top-4 z-[100] flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-2xl backdrop-blur-lg ${
            toast.error
              ? "border-red-500/60 bg-red-950/85 text-red-100"
              : "border-emerald-500/50 bg-emerald-950/85 text-emerald-100"
          }`}
        >
          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs ${toast.error ? "bg-red-500/25 text-red-300" : "bg-emerald-500/25 text-emerald-300"}`}>
            {toast.error ? "!" : "✓"}
          </span>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
