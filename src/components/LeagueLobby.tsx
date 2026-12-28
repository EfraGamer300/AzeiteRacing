"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { LeagueSummary } from "@/lib/leagueTypes";
import MenuHeader from "./MenuHeader";
import SiteFooter from "./SiteFooter";

const ROLE_LABELS: Record<LeagueSummary["role"], string> = {
  owner: "Dono",
  admin: "Admin",
  member: "Membro",
};

const IconTrophy = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <path d="M8 21h8" />
    <path d="M12 17v4" />
    <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
    <path d="M7 6H4v2a3 3 0 0 0 3 3" />
    <path d="M17 6h3v2a3 3 0 0 1-3 3" />
  </svg>
);

const IconKey = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-6 w-6"
    aria-hidden="true"
  >
    <circle cx="7.5" cy="15.5" r="4.5" />
    <path d="m10.7 12.3 8.8-8.8" />
    <path d="m16 7 2.5 2.5" />
    <path d="m19 4 2 2" />
  </svg>
);

const IconCopy = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-3.5 w-3.5"
    aria-hidden="true"
  >
    <rect x="9" y="9" width="11" height="11" rx="1.5" />
    <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
  </svg>
);

const IconCheck = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-3.5 w-3.5"
    aria-hidden="true"
  >
    <path d="m5 12 4.5 4.5L19 7" />
  </svg>
);

function formatCreatedAt(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getUTCFullYear()}`;
}

export default function LeagueLobby({
  userName,
  isAdmin = false,
  initialLeagues,
}: {
  userName: string;
  isAdmin?: boolean;
  initialLeagues: LeagueSummary[];
}) {
  const firstName = userName.split(" ")[0] || userName;
  const [leagues, setLeagues] = useState<LeagueSummary[]>(initialLeagues);

  const [createName, setCreateName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createdLeague, setCreatedLeague] = useState<LeagueSummary | null>(null);

  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [joinNotice, setJoinNotice] = useState("");

  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [toast, setToast] = useState("");
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  };

  const copyCode = async (league: LeagueSummary) => {
    if (!league.inviteCode) return;
    try {
      await navigator.clipboard.writeText(league.inviteCode);
      setCopiedId(league.id);
      showToast("Código de convite copiado.");
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopiedId(null), 1800);
    } catch {
      showToast(`Copie o código manualmente: ${league.inviteCode}`);
    }
  };

  const upsertLeague = (league: LeagueSummary) => {
    setLeagues((current) => [league, ...current.filter((item) => item.id !== league.id)]);
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateError("");
    setCreatedLeague(null);

    const name = createName.trim().replace(/\s+/g, " ");
    if (name.length < 3 || name.length > 60) {
      setCreateError("O nome da liga deve ter entre 3 e 60 caracteres.");
      return;
    }

    setCreating(true);
    try {
      const response = await fetch("/api/leagues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setCreateError(
          typeof payload.error === "string"
            ? payload.error
            : "Não foi possível criar a liga.",
        );
        return;
      }
      const league = payload.league as LeagueSummary | undefined;
      if (!league) {
        setCreateError("Resposta inválida do servidor. Tente novamente.");
        return;
      }
      upsertLeague(league);
      setCreatedLeague(league);
      setCreateName("");
      showToast("Liga criada com sucesso.");
    } catch {
      setCreateError("Falha de conexão. Tente novamente.");
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setJoinError("");
    setJoinNotice("");

    const code = joinCode.trim().toUpperCase();
    if (!code) {
      setJoinError("Informe o código de convite.");
      return;
    }
    if (code.length !== 8) {
      setJoinError("O código de convite tem 8 caracteres.");
      return;
    }

    setJoining(true);
    try {
      const response = await fetch("/api/leagues/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setJoinError(
          typeof payload.error === "string"
            ? payload.error
            : "Não foi possível entrar na liga.",
        );
        return;
      }
      const league = payload.league as LeagueSummary | undefined;
      if (!league) {
        setJoinError("Resposta inválida do servidor. Tente novamente.");
        return;
      }
      upsertLeague(league);
      setJoinCode("");
      setJoinNotice(
        payload.alreadyMember
          ? `Você já participa da liga “${league.name}”.`
          : `Você entrou na liga “${league.name}”.`,
      );
      showToast(payload.alreadyMember ? "Você já está nessa liga." : "Você entrou na liga.");
    } catch {
      setJoinError("Falha de conexão. Tente novamente.");
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="landing flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)] antialiased">
      <MenuHeader userName={firstName} isAdmin={isAdmin} active="menu" />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav
          aria-label="Navegação"
          className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]"
        >
          <Link href="/hub" className="transition-colors hover:text-[var(--fg)]">
            ← Menu principal
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--fg-muted)]">League</span>
        </nav>

        <section className="mt-5 flex flex-col gap-5 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
              League
            </span>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
              Crie sua liga. Desafie seus rivais.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
              Monte um campeonato privado com seus amigos ou entre em uma liga existente usando um código de convite.
            </p>
          </div>
          <div className="shrink-0 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
            Ligas privadas · <span className="text-[var(--fg-muted)]">Até 12 membros</span>
          </div>
        </section>

        <section className="mt-8 grid gap-4 lg:grid-cols-2" aria-label="Criar ou entrar em uma liga">
          <article className="relative flex flex-col overflow-hidden border border-[var(--accent-border)] bg-[var(--surface)] p-5 sm:p-6">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)]" />

            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
                01 · Organizar
              </span>
              <span className="inline-flex items-center gap-1.5 border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                Disponível
              </span>
            </div>

            <span className="mt-6 inline-flex h-12 w-12 items-center justify-center border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <IconTrophy />
            </span>

            <h2 className="mt-5 font-display text-3xl font-bold tracking-tight">Criar minha liga</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--fg-muted)]">
              Dê um nome ao seu campeonato e receba um código exclusivo para convidar quem você quiser.
            </p>

            <div className="mt-4 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
              <span className="border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1">Liga privada</span>
              <span className="border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1">Código exclusivo</span>
              <span className="border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1">Até 12 membros</span>
            </div>

            <div className="flex-1" aria-hidden="true" />

            <form onSubmit={handleCreate} className="mt-6 space-y-3 border-t border-[var(--border)] pt-5" noValidate>
              <label className="block space-y-1.5">
                <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                  Nome da liga
                </span>
                <input
                  type="text"
                  name="leagueName"
                  autoComplete="off"
                  required
                  minLength={3}
                  maxLength={60}
                  value={createName}
                  onChange={(event) => {
                    setCreateName(event.target.value);
                    if (createError) setCreateError("");
                  }}
                  placeholder="Ex.: Liga dos Amigos"
                  aria-invalid={Boolean(createError)}
                  aria-describedby="create-league-hint"
                  className="h-11 w-full px-3 text-sm"
                />
                <span
                  id="create-league-hint"
                  className="block font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-subtle)]"
                >
                  Use de 3 a 60 caracteres
                </span>
              </label>

              {createError && (
                <div
                  role="alert"
                  className="border border-[var(--live-border)] bg-[var(--live-soft)] px-3 py-2 text-sm text-[var(--live)]"
                >
                  {createError}
                </div>
              )}

              {createdLeague && createdLeague.inviteCode && (
                <div
                  role="status"
                  className="border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3"
                >
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--accent-text)]">
                    Liga criada
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--fg)]">
                    “{createdLeague.name}” está pronta. Compartilhe o código de convite:
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <code className="border border-[var(--accent-border)] bg-[var(--surface)] px-3 py-1.5 font-mono text-sm font-semibold tracking-[0.16em] text-[var(--fg)]">
                      {createdLeague.inviteCode}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyCode(createdLeague)}
                      className="inline-flex h-9 items-center justify-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent-text)]"
                    >
                      {copiedId === createdLeague.id ? (
                        <>
                          <IconCheck /> Copiado
                        </>
                      ) : (
                        <>
                          <IconCopy /> Copiar código
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={creating}
                className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 text-sm font-medium tracking-[0.01em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating ? "Criando liga…" : "Criar minha liga"}
                {!creating && (
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                )}
              </button>
            </form>
          </article>

          <article className="relative flex flex-col overflow-hidden border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
                02 · Participar
              </span>
              <span className="inline-flex items-center gap-1.5 border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--fg-muted)]">
                Com código
              </span>
            </div>

            <span className="mt-6 inline-flex h-12 w-12 items-center justify-center border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--fg-muted)]">
              <IconKey />
            </span>

            <h2 className="mt-5 font-display text-3xl font-bold tracking-tight">Entrar com código</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--fg-muted)]">
              Recebeu um convite? Digite o código de 8 caracteres compartilhado pelo dono da liga para entrar no
              campeonato.
            </p>

            <div className="mt-4 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
              <span className="border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1">Código de 8 caracteres</span>
              <span className="border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1">Entrada imediata</span>
            </div>

            <div className="flex-1" aria-hidden="true" />

            <form onSubmit={handleJoin} className="mt-6 space-y-3 border-t border-[var(--border)] pt-5" noValidate>
              <label className="block space-y-1.5">
                <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                  Código de convite
                </span>
                <input
                  type="text"
                  name="joinCode"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  required
                  maxLength={8}
                  value={joinCode}
                  onChange={(event) => {
                    setJoinCode(
                      event.target.value
                        .toUpperCase()
                        .replace(/[^A-Z0-9]/g, "")
                        .slice(0, 8),
                    );
                    if (joinError) setJoinError("");
                    if (joinNotice) setJoinNotice("");
                  }}
                  placeholder="A9K2F7QX"
                  aria-invalid={Boolean(joinError)}
                  aria-describedby="join-code-hint"
                  className="h-11 w-full px-3 font-mono text-sm uppercase tracking-[0.2em] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal"
                />
                <span
                  id="join-code-hint"
                  className="block font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-subtle)]"
                >
                  Letras e números · não diferencia maiúsculas de minúsculas
                </span>
              </label>

              {joinError && (
                <div
                  role="alert"
                  className="border border-[var(--live-border)] bg-[var(--live-soft)] px-3 py-2 text-sm text-[var(--live)]"
                >
                  {joinError}
                </div>
              )}

              {joinNotice && (
                <div
                  role="status"
                  className="border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-2 text-sm text-[var(--fg)]"
                >
                  {joinNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={joining}
                className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 text-sm font-medium tracking-[0.01em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {joining ? "Entrando na liga…" : "Entrar na liga"}
                {!joining && <span aria-hidden="true">→</span>}
              </button>
            </form>
          </article>
        </section>

        <section className="mt-10" aria-labelledby="my-leagues-heading">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--border)] pb-4">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent-text)]">
                Seus campeonatos
              </p>
              <h2 id="my-leagues-heading" className="mt-1 font-display text-2xl font-semibold tracking-tight">
                Minhas ligas
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
              {leagues.length === 0
                ? "Nenhuma liga ainda"
                : `${leagues.length} ${leagues.length === 1 ? "liga" : "ligas"}`}
            </span>
          </div>

          {leagues.length === 0 ? (
            <div className="mt-4 flex items-center gap-4 border border-dashed border-[var(--border-strong)] bg-[var(--surface)]/60 p-5 sm:p-6">
              <span
                aria-hidden="true"
                className="hidden h-11 w-11 shrink-0 place-items-center border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--fg-subtle)] sm:grid"
              >
                <IconTrophy />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--fg-muted)]">
                  Você ainda não está em uma liga
                </h3>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--fg-subtle)]">
                  Crie sua própria liga ou peça o código de convite para o dono e entre usando o formulário acima.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {leagues.map((league) => (
                <article
                  key={league.id}
                  className="flex min-h-[220px] flex-col border border-[var(--border)] bg-[var(--surface)] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] ${
                        league.role === "owner" || league.role === "admin"
                          ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]"
                          : "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--fg-muted)]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          league.role === "owner" || league.role === "admin"
                            ? "bg-[var(--accent)]"
                            : "bg-[var(--border-strong)]"
                        }`}
                      />
                      {ROLE_LABELS[league.role]}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
                      Em preparação
                    </span>
                  </div>

                  <h3 className="mt-4 break-words font-display text-xl font-semibold tracking-tight">
                    {league.name}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
                    <span>
                      {league.memberCount} {league.memberCount === 1 ? "membro" : "membros"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Criada em {formatCreatedAt(league.createdAt)}</span>
                  </div>

                  {league.inviteCode ? (
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-[var(--border)] pt-4">
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                          Código de convite
                        </p>
                        <code className="mt-1 block font-mono text-sm font-semibold tracking-[0.16em] text-[var(--fg)]">
                          {league.inviteCode}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyCode(league)}
                        title="Copiar código de convite"
                        aria-label={`Copiar código de convite da liga ${league.name}`}
                        className="inline-flex h-9 items-center justify-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent-text)]"
                      >
                        {copiedId === league.id ? (
                          <>
                            <IconCheck /> Copiado
                          </>
                        ) : (
                          <>
                            <IconCopy /> Copiar
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-auto flex items-center gap-2 border-t border-[var(--border)] pt-4 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                      Aguardando configuração da liga
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]">
          <span>Ligas privadas · entre com o código de convite de 8 caracteres</span>
          <Link href="/hub" className="text-[var(--accent-text)] transition-colors hover:underline">
            ← Voltar ao menu
          </Link>
        </div>
      </main>

      <SiteFooter />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2.5 border border-[var(--accent-border)] bg-[var(--surface-elevated)] px-4 py-3 text-sm font-medium text-[var(--fg)] shadow-2xl sm:right-6"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
          {toast}
        </div>
      )}
    </div>
  );
}
