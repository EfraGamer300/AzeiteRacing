"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import MenuHeader from "./MenuHeader";
import SiteFooter from "./SiteFooter";

const IconSteering = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M12 14.5V21" />
    <path d="m9.8 10.7-6.3-1.4" />
    <path d="m14.2 10.7 6.3-1.4" />
  </svg>
);

const IconFlag = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
    <path d="M5 21V4" />
    <path d="M5 4h13l-2.5 4L18 12H5" />
  </svg>
);

const IconLock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <rect x="4" y="10" width="16" height="10" rx="1.5" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
);

const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <path d="m5 12 4.5 4.5L19 7" />
  </svg>
);

export default function NewSave({ userName, isAdmin = false }: { userName: string; isAdmin?: boolean }) {
  const firstName = userName.split(" ")[0] || userName;
  const [selectedMode, setSelectedMode] = useState<"team" | null>(null);
  const [notice, setNotice] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const showNotice = (message: string) => {
    setNotice(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 2800);
  };

  const selectTeam = () => {
    setSelectedMode("team");
    setNotice("");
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
          <Link href="/singleplayer/saves" className="transition-colors hover:text-[var(--fg)]">
            Saves
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--fg-muted)]">Novo save</span>
        </nav>

        <section className="mt-5 flex flex-col gap-5 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
              Novo save · Etapa 01 de 02
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
              Escolha o seu papel na pista.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
              Comece uma nova carreira no AzeiteRacing. Assuma o comando de uma equipe agora — ou, em breve, vista o
              crachá da FIA para dirigir a liga.
            </p>
          </div>
          <div className="shrink-0 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
            Carreira · <span className="text-[var(--fg-muted)]">1 de 2</span>
          </div>
        </section>

        <section className="mt-8" aria-label="Escolha o modo da carreira">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--border)] pb-4">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent-text)]">
                Perfil da carreira
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">
                Como você quer começar?
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
              Escolha uma opção para continuar
            </span>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <button
              type="button"
              onClick={selectTeam}
              aria-pressed={selectedMode === "team"}
              className={`group relative flex min-h-[390px] flex-col overflow-hidden border bg-[var(--surface)] p-5 text-left transition-colors sm:p-6 ${
                selectedMode === "team"
                  ? "border-[var(--accent)]"
                  : "border-[var(--border)] hover:border-[var(--accent-border)]"
              }`}
            >
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)]" />

              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
                  01 · Equipe
                </span>
                <span className="inline-flex items-center gap-1.5 border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  Disponível
                </span>
              </div>

              <span className="mt-6 inline-flex h-12 w-12 items-center justify-center border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]">
                <IconSteering />
              </span>

              <h3 className="mt-5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Controlar uma equipe
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--fg-muted)]">
                Assuma o comando de uma equipe: monte a escalação de pilotos, defina a estratégia e dispute a temporada
                etapa por etapa.
              </p>

              <ul className="mt-5 space-y-2 text-sm text-[var(--fg-muted)]">
                {[
                  "Escolha e gerencie sua equipe",
                  "Contrate pilotos e monte a escalação",
                  "Dispute etapas e acompanhe o ranking",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]">
                      <Check />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--accent-text)]">
                  {selectedMode === "team" ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Check /> Modo selecionado
                    </span>
                  ) : (
                    "Selecionar modo"
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 place-items-center border border-[var(--accent-border)] bg-[var(--accent-soft)] text-sm text-[var(--accent-text)] transition-transform group-hover:translate-x-0.5"
                >
                  →
                </span>
              </div>
            </button>

            <button
              type="button"
              aria-disabled="true"
              onClick={() => showNotice("O modo FIA estará disponível em breve.")}
              style={{ cursor: "not-allowed" }}
              className="group relative flex min-h-[390px] flex-col overflow-hidden border border-dashed border-[var(--border-strong)] bg-[var(--surface)]/60 p-5 text-left opacity-80 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
                  02 · Federação
                </span>
                <span className="inline-flex items-center gap-1.5 border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--fg-subtle)]">
                  <IconLock />
                  Em breve
                </span>
              </div>

              <span className="mt-6 inline-flex h-12 w-12 items-center justify-center border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--fg-subtle)]">
                <IconFlag />
              </span>

              <h3 className="mt-5 font-display text-3xl font-bold tracking-tight text-[var(--fg-muted)] sm:text-4xl">
                Ser a FIA
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--fg-subtle)]">
                Assuma o comando da federação: crie regulamentos, organize o calendário e gerencie equipes, pilotos e
                resultados da liga.
              </p>

              <ul className="mt-5 space-y-2 text-sm text-[var(--fg-subtle)]">
                {[
                  "Defina calendário e regulamento",
                  "Organize equipes, pilotos e etapas",
                  "Homologue resultados e rankings",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-[9px] h-1 w-1 shrink-0 bg-[var(--border-strong)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
                  Em desenvolvimento
                </span>
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 place-items-center border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--fg-subtle)]"
                >
                  <IconLock />
                </span>
              </div>
            </button>
          </div>
        </section>

        <section className="mt-6 flex flex-col gap-4 border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center border border-[var(--accent-border)] bg-[var(--accent-soft)] font-mono text-[10px] font-medium text-[var(--accent-text)]">
              02
            </span>
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                Próxima etapa
              </p>
              <p className="mt-1 font-display text-lg font-semibold tracking-tight text-[var(--fg)]">
                Configurar sua equipe
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                {selectedMode === "team"
                  ? "Modo equipe selecionado. Na próxima etapa você vai escolher a equipe, o nome do save e a temporada."
                  : "Selecione “Controlar uma equipe” acima para liberar o próximo passo."}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={selectedMode !== "team"}
            onClick={() => showNotice("Próxima etapa: configurar sua equipe.")}
            title={
              selectedMode === "team"
                ? "Continuar para a configuração da equipe"
                : "Selecione uma opção disponível para continuar"
            }
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 text-sm font-medium tracking-[0.01em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] disabled:border-[var(--border)] disabled:bg-[var(--surface-muted)] disabled:text-[var(--fg-subtle)]"
          >
            Continuar
            <span aria-hidden="true">→</span>
          </button>
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]">
          <span>Cada conta tem 3 slots de save · progresso isolado por usuário</span>
          <Link href="/singleplayer/saves" className="text-[var(--accent-text)] transition-colors hover:underline">
            ← Voltar aos saves
          </Link>
        </div>
      </main>

      <SiteFooter />

      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-4 z-50 flex max-w-sm items-center gap-2.5 border border-[var(--accent-border)] bg-[var(--surface-elevated)] px-4 py-3 text-sm font-medium text-[var(--fg)] shadow-2xl sm:right-6"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
          {notice}
        </div>
      )}
    </div>
  );
}
