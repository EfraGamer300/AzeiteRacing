"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { GameData } from "@/lib/game";
import { activeSeason, findSession, seasonRounds, standings } from "@/lib/game";

const IconPlay = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <polygon points="6 3 20 12 6 21 6 3" />
  </svg>
);
const IconArrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);
const IconTrophy = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true">
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </svg>
);
const IconFlag = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true">
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
    <line x1="4" y1="22" x2="4" y2="15" />
  </svg>
);
const IconSun = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
  </svg>
);
const IconMoon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
);
const IconMenu = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <path d="M4 12h16" /><path d="M4 18h16" /><path d="M4 6h16" />
  </svg>
);
const IconClose = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);

const NAV = [
  ["/", "Início"],
  ["/hub", "Jogar"],
  ["/dashboard/calendario", "Calendário"],
  ["/dashboard/equipes", "Equipes"],
  ["/dashboard/pilotos", "Pilotos"],
  ["/dashboard/campeonato/pilotos", "Ranking"],
] as const;

export default function Home() {
  const [data, setData] = useState<GameData | null>(null);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [me, setMe] = useState<{ id: number; name: string; email: string; role: "user" | "admin" } | null>(null);

  useEffect(() => {
    fetch("/api/data", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError("Não foi possível carregar os dados da liga."));
  }, []);

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("light") ? "light" : "dark");
  }, []);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((j) => setMe(j.user ?? null))
      .catch(() => setMe(null));
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    setMe(null);
    setMenuOpen(false);
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    const d = document.documentElement;
    d.classList.remove("dark", "light");
    d.classList.add(next);
    d.dataset.theme = next;
    try {
      localStorage.setItem("azeiteracing-theme", next);
    } catch {
      /* ignore */
    }
  };

  const season = data ? activeSeason(data) : null;
  const rounds = data && season ? seasonRounds(data, season.id) : [];
  const doneRaces =
    data && season
      ? rounds
          .map((round) => ({
            round,
            session: findSession(data, round.id, "RACE"),
            circuit: data.circuits.find((c) => c.id === round.circuitId),
          }))
          .filter((x) => x.session?.status === "done" && (x.session.results?.length ?? 0) > 0)
          .reverse()
      : [];
  const table = data && season ? standings(data, season.id) : null;
  const topDrivers = table?.drivers.slice(0, 5) ?? [];
  const seasonDone = rounds.length > 0 && doneRaces.length === rounds.length;

  return (
    <div className="landing flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)] antialiased">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link className="flex shrink-0 items-center gap-2.5 text-[var(--fg)]" href="/">
            <span aria-hidden="true" className="relative inline-flex h-7 w-7 items-center justify-center border border-[var(--accent-border)] bg-[var(--accent)]">
              <span className="h-[1px] w-full bg-[var(--accent-fg)]/45" />
              <span className="absolute h-2.5 w-2.5 border border-[var(--accent-fg)] bg-[var(--accent)]" />
              <span className="absolute h-1 w-1 bg-[var(--accent-fg)]" />
            </span>
            <span className="font-display text-sm font-bold uppercase tracking-[0.14em]">
              Azeite<span className="text-[var(--accent-text)]">Racing</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
            {NAV.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={`relative px-3 py-2 text-xs font-medium uppercase tracking-[0.06em] transition-colors ${
                  href === "/" ? "text-[var(--fg)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {label}
                {href === "/" && <span className="absolute inset-x-3 -bottom-[17px] h-[2px] bg-[var(--accent)]" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {me ? (
              <>
                {me.role === "admin" && (
                  <Link
                    href="/admin"
                    title="Painel administrativo"
                    className="hidden h-9 items-center border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--accent-text)] transition-colors hover:border-[var(--accent)] sm:inline-flex"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  href="/hub"
                  title="Menu principal"
                  className="hidden h-9 items-center border border-[var(--accent)] bg-[var(--accent)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] sm:inline-flex"
                >
                  Menu
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="hidden h-9 items-center border border-[var(--border)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)] sm:inline-flex"
                >
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden h-9 items-center border border-[var(--border)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent-text)] sm:inline-flex"
                >
                  Entrar
                </Link>
                <Link
                  href="/register"
                  className="hidden h-9 items-center border border-[var(--accent)] bg-[var(--accent)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] sm:inline-flex"
                >
                  Criar conta
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Alternar para modo claro" : "Alternar para modo escuro"}
              title={theme === "dark" ? "Modo claro" : "Modo escuro"}
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              {theme === "dark" ? <IconSun /> : <IconMoon />}
            </button>
            <div className="hidden h-9 items-center border border-[var(--border)] bg-[var(--surface-muted)] px-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-muted)] sm:flex">
              Temp {season?.year ?? "—"}
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] lg:hidden"
            >
              {menuOpen ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-3 sm:px-6 lg:hidden" aria-label="Navegação móvel">
            <div className="flex flex-col gap-1">
              {NAV.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`px-3 py-2 text-xs font-medium uppercase tracking-[0.06em] transition-colors ${
                    href === "/" ? "bg-[var(--surface-muted)] text-[var(--fg)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  {label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-[var(--border)] pt-3">
                {me ? (
                  <>
                    {me.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="inline-flex h-10 items-center justify-center border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--accent-text)]"
                      >
                        Admin
                      </Link>
                    )}
                    <Link
                      href="/hub"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex h-10 items-center justify-center border border-[var(--accent)] bg-[var(--accent)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--accent-fg)]"
                    >
                      Menu principal
                    </Link>
                    <button
                      type="button"
                      onClick={() => void logout()}
                      className="inline-flex h-10 items-center justify-center border border-[var(--border)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg-muted)]"
                    >
                      Sair ({me.email})
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex h-10 items-center justify-center border border-[var(--border)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg)]"
                    >
                      Entrar
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex h-10 items-center justify-center border border-[var(--accent)] bg-[var(--accent)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--accent-fg)]"
                    >
                      Criar conta
                    </Link>
                  </>
                )}
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-12">
          {/* HERO */}
          <section className="grid gap-8 border-b border-[var(--border)] pb-12 lg:grid-cols-12 lg:items-end">
            <div className="space-y-6 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
                  Temporada Aberta
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                  Fórmula 1 · Circuitos reais · Simulação ao vivo
                </span>
              </div>
              <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-tight text-[var(--fg)] sm:text-5xl lg:text-6xl">
                Monte sua equipe, domine a pista e assista cada volta{" "}
                <span className="text-[var(--accent-text)]">ao vivo</span>.
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
                Crie sua equipe, escale seus pilotos e acompanhe a liga, o ranking e as corridas ao vivo — do treino livre à bandeirada.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/dashboard/corrida"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap border border-[var(--accent)] bg-[var(--accent)] px-6 text-sm font-medium tracking-[0.01em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
                >
                  <IconPlay />
                  Assistir Corrida
                </Link>
                <Link
                  href="/dashboard/campeonato/pilotos"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap border border-[var(--border)] bg-transparent px-6 text-sm font-medium tracking-[0.01em] text-[var(--fg)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent-text)]"
                >
                  Explorar Ranking
                  <IconArrow />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 border border-[var(--border)] bg-[var(--surface)] lg:col-span-4 lg:grid-cols-1 lg:divide-y lg:divide-[var(--border)]">
              <div className="border-r border-[var(--border)] p-4 lg:flex lg:items-baseline lg:justify-between lg:border-r-0 lg:px-5 lg:py-4">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">Equipes Ativas</span>
                <span className="mt-1 block font-mono text-2xl font-semibold tabular-nums text-[var(--fg)] lg:mt-0">{data ? data.teams.length : "—"}</span>
              </div>
              <div className="border-r border-[var(--border)] p-4 lg:flex lg:items-baseline lg:justify-between lg:border-r-0 lg:px-5 lg:py-4">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">Etapas Finalizadas</span>
                <span className="mt-1 block font-mono text-2xl font-semibold tabular-nums text-[var(--fg)] lg:mt-0">{data ? doneRaces.length : "—"}</span>
              </div>
              <div className="p-4 lg:flex lg:items-baseline lg:justify-between lg:px-5 lg:py-4">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">Liga</span>
                <span className="mt-1 block font-mono text-2xl font-semibold tabular-nums text-[var(--accent-text)] lg:mt-0">1</span>
              </div>
            </div>
          </section>

          {/* RESULTADOS + TOP 5 */}
          <div className="grid gap-8 lg:grid-cols-12">
            <section className="space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <h2 className="font-display text-lg font-semibold tracking-tight">Últimos Resultados</h2>
                <Link href="/dashboard/historico" className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent-text)] hover:underline">
                  Histórico completo →
                </Link>
              </div>

              {error ? (
                <div className="border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--fg-muted)]">{error}</div>
              ) : !data ? (
                <div className="flex items-center gap-3 border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--fg-muted)]">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
                  Carregando resultados…
                </div>
              ) : doneRaces.length === 0 ? (
                <div className="border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--fg-muted)]">
                  Nenhuma corrida disputada ainda.{" "}
                  <Link href="/dashboard/corrida" className="text-[var(--accent-text)] hover:underline">
                    Vá para a pista →
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
                  {doneRaces.slice(0, 6).map(({ round, session, circuit }) => {
                    const results = [...(session?.results ?? [])].sort((a, b) => a.pos - b.pos);
                    const winner = results[0];
                    const second = results[1];
                    if (!winner) return null;
                    const teamShort = data.teams.find((t) => t.id === winner.teamId)?.shortName ?? winner.driverName.slice(0, 2).toUpperCase();
                    return (
                      <Link
                        key={round.id}
                        href="/dashboard/historico"
                        className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--surface-muted)]/60"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="grid h-8 w-8 shrink-0 place-items-center border border-[var(--border)] font-mono text-[9px] font-bold"
                            style={{ background: winner.color, color: "#fff", textShadow: "0 1px 2px rgba(0,0,0,0.65)" }}
                          >
                            {teamShort}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[var(--fg)]">{winner.driverName}</p>
                            <p className="truncate font-mono text-[10px] uppercase text-[var(--fg-subtle)]">
                              {circuit?.flag} {circuit?.name ?? "Circuito"} · Etapa {round.position}
                            </p>
                          </div>
                        </div>
                        <div className="text-center">
                          <span className="inline-block border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 font-mono text-sm font-bold tabular-nums">
                            1º
                          </span>
                          <p className="mt-0.5 font-mono text-[10px] tabular-nums text-[var(--fg-subtle)]">
                            {second ? second.gap || "Vencedor" : "Vencedor"}
                          </p>
                        </div>
                        <div className="flex min-w-0 items-center justify-end gap-2.5 text-right">
                          {second ? (
                            <>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-[var(--fg)]">{second.driverName}</p>
                                <p className="truncate font-mono text-[10px] uppercase text-[var(--fg-subtle)]">{second.teamName}</p>
                              </div>
                              <span
                                className="grid h-8 w-8 shrink-0 place-items-center border border-[var(--border)] font-mono text-[9px] font-bold"
                                style={{ background: second.color, color: "#fff", textShadow: "0 1px 2px rgba(0,0,0,0.65)" }}
                              >
                                {data.teams.find((t) => t.id === second.teamId)?.shortName ?? "P2"}
                              </span>
                            </>
                          ) : (
                            <span className="font-mono text-xs text-[var(--fg-subtle)]">—</span>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="space-y-4 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <div className="flex items-center gap-2">
                  <IconTrophy />
                  <h2 className="font-display text-lg font-semibold tracking-tight">Top 5 Geral</h2>
                </div>
                <Link href="/dashboard/campeonato/pilotos" className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent-text)] hover:underline">
                  Completo →
                </Link>
              </div>

              <div className="border border-[var(--border)] bg-[var(--surface)]">
                <div className="grid grid-cols-[2rem_1fr_2.5rem_2.5rem_3rem] border-b border-[var(--border)] bg-[var(--surface-muted)]/60 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                  <span title="Posição na tabela">#</span>
                  <span>Piloto</span>
                  <span className="text-right" title="Vitórias">V</span>
                  <span className="text-right" title="Pódios">Pód</span>
                  <span className="text-right" title="Pontos totais">PTS</span>
                </div>
                {topDrivers.length === 0 ? (
                  <div className="px-3 py-6 text-center text-sm text-[var(--fg-muted)]">
                    {data ? "A classificação aparece após as primeiras corridas." : "Carregando classificação…"}
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border)]">
                    {topDrivers.map((d, i) => (
                      <Link
                        key={d.id}
                        href="/dashboard/campeonato/pilotos"
                        className="grid grid-cols-[2rem_1fr_2.5rem_2.5rem_3rem] items-center px-3 py-2.5 text-sm transition-colors hover:bg-[var(--surface-muted)]/60"
                      >
                        <span className={`font-mono text-xs font-semibold tabular-nums ${i === 0 ? "text-[var(--accent-text)]" : "text-[var(--fg-subtle)]"}`}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div className="flex min-w-0 items-center gap-2 pr-2">
                          <span
                            className="inline-flex h-5 w-5 shrink-0 items-center justify-center border border-[var(--border)] font-mono text-[8px] font-bold text-white"
                            style={{ background: d.color }}
                          >
                            {d.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                          </span>
                          <span className="truncate font-medium text-[var(--fg)]">{d.name}</span>
                        </div>
                        <span className="text-right font-mono text-xs tabular-nums text-[var(--fg-muted)]">{d.wins}</span>
                        <span className="text-right font-mono text-xs tabular-nums text-[var(--fg-muted)]">{d.podiums}</span>
                        <span className="text-right font-mono text-sm font-bold tabular-nums text-[var(--fg)]">{d.points}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* LIGA (única) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div className="flex items-center gap-2">
                <IconFlag />
                <h2 className="font-display text-lg font-semibold tracking-tight">Liga em Destaque</h2>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">Liga única</span>
            </div>
            {season ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Link className="group block" href="/dashboard/temporada">
                  <div className="h-full border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] transition-colors group-hover:border-[var(--accent)]">
                    <div className="flex h-full flex-col justify-between gap-4 px-5 py-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="grid h-10 w-10 place-items-center border border-[var(--border)] bg-[var(--surface-muted)] font-display text-xs font-bold italic text-[var(--accent-text)]">
                            F1
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap border px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] ${
                              seasonDone
                                ? "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--fg-muted)]"
                                : "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]"
                            }`}
                          >
                            {seasonDone ? "Encerrada" : "Em Andamento"}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-display text-base font-semibold text-[var(--fg)] group-hover:text-[var(--accent-text)]">
                            {season.name} {season.year}
                          </h3>
                          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-subtle)]">
                            {rounds.length} etapas · Fórmula 1
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 font-mono text-[11px] text-[var(--fg-muted)]">
                        <span>Pontos Corridos</span>
                        <span className="tabular-nums">{doneRaces.length}/{rounds.length}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ) : (
              <div className="border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--fg-muted)]">
                {data ? "Nenhuma temporada criada ainda." : "Carregando liga…"}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)] sm:px-6 lg:px-8">
          <span>AzeiteRacing · Simulador de corrida</span>
          <span>Liga única · Temporada {season?.year ?? "—"}</span>
        </div>
      </footer>
    </div>
  );
}
