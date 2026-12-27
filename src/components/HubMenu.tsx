"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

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

const UPCOMING_MODES = [
  {
    index: "02",
    title: "Multiplayer",
    tag: "Em breve",
    description: "Dispute corridas ao vivo com outros jogadores em tempo real, cada um no comando da sua equipe.",
  },
  {
    index: "03",
    title: "Cooperativo",
    tag: "Em breve",
    description: "Divida a mesma equipe e o mesmo save com amigos e tomem as decisões da temporada juntos.",
  },
  {
    index: "04",
    title: "League",
    tag: "Em breve",
    description: "Crie uma liga, convide participantes e dispute um campeonato compartilhado com calendário e ranking próprios.",
  },
];

export default function HubMenu({ user }: { user: { name: string; email: string } }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("light") ? "light" : "dark");
  }, []);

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

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    window.location.href = "/";
  };

  const firstName = user.name.split(" ")[0] || user.name;

  return (
    <div className="landing flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)] antialiased">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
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

          <div className="flex items-center gap-2">
            <span className="hidden max-w-[180px] truncate font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)] md:inline">
              Olá, {firstName}
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Alternar para modo claro" : "Alternar para modo escuro"}
              title={theme === "dark" ? "Modo claro" : "Modo escuro"}
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              {theme === "dark" ? <IconSun /> : <IconMoon />}
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-9 items-center border border-[var(--border)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <section className="flex flex-col gap-4 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
              Menu principal
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
              Escolha seu modo de jogo.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
              Bem-vindo, {user.name}. Entre na pista sozinho ou prepare-se para os modos com amigos e ligas.
            </p>
          </div>
          <div className="shrink-0 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
            Sessão · <span className="text-[var(--fg-muted)]">{user.email}</span>
          </div>
        </section>

        <section className="mt-8 grid gap-4 lg:grid-cols-2" aria-label="Modos de jogo">
          <Link
            href="/dashboard"
            className="group relative overflow-hidden border border-[var(--accent-border)] bg-[var(--surface)] transition-colors hover:border-[var(--accent)] lg:col-span-2"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)]" />
            <div className="relative grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em]">
                  <span className="border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[var(--accent-text)]">
                    01 · Singleplayer
                  </span>
                  <span className="text-[var(--fg-subtle)]">Disponível agora</span>
                </div>
                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">Jogar</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--fg-muted)]">
                  Assuma o comando da sua categoria: monte equipes e pilotos, defina o calendário e dispute cada etapa, do treino livre à bandeirada.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                  <span className="border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1">Carreira</span>
                  <span className="border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1">Temporada completa</span>
                  <span className="border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1">Corridas ao vivo</span>
                </div>
                <span className="mt-6 inline-flex h-11 items-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 text-sm font-medium tracking-[0.01em] text-[var(--accent-fg)] transition-colors group-hover:border-[var(--accent-hover)] group-hover:bg-[var(--accent-hover)]">
                  Entrar no dashboard
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                </span>
              </div>
              <div aria-hidden="true" className="hidden select-none md:flex">
                <div className="relative flex h-44 w-44 flex-col items-center justify-center border border-[var(--border)] bg-[var(--surface-muted)]">
                  <span className="absolute inset-x-0 top-0 h-1.5 bg-[var(--accent)]" />
                  <span className="font-display text-7xl font-bold italic leading-none text-[var(--accent-text)]">01</span>
                  <span className="mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--fg-subtle)]">Acelere</span>
                </div>
              </div>
            </div>
          </Link>

          {UPCOMING_MODES.map((mode) => (
            <article
              key={mode.title}
              aria-disabled="true"
              className="relative flex min-h-[230px] flex-col border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                  {mode.index}
                </span>
                <span className="border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--fg-subtle)]">
                  {mode.tag}
                </span>
              </div>
              <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-[var(--fg-muted)]">{mode.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--fg-subtle)]">{mode.description}</p>
              <div className="mt-auto flex items-center gap-2 pt-6 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--border-strong)]" />
                Em desenvolvimento
              </div>
            </article>
          ))}
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]">
          <span>Novos modos serão liberados nas próximas atualizações.</span>
          <Link href="/" className="text-[var(--accent-text)] transition-colors hover:underline">
            ← Voltar ao site
          </Link>
        </div>
      </main>
    </div>
  );
}
