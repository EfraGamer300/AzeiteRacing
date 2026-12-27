"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import MenuHeader from "./MenuHeader";

const SAVE_INFO = [
  { label: "Temporada", value: "Mundial 2026" },
  { label: "Etapa", value: "1 de 23" },
  { label: "Último acesso", value: "Hoje" },
  { label: "Tempo de jogo", value: "12h 40min" },
];

export default function SingleplayerSaves({ userName }: { userName: string }) {
  const firstName = userName.split(" ")[0] || userName;
  const [notice, setNotice] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const showSoon = (message: string) => {
    setNotice(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 2600);
  };

  return (
    <div className="landing flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)] antialiased">
      <MenuHeader userName={firstName} />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label="Navegação" className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]">
          <Link href="/hub" className="transition-colors hover:text-[var(--fg)]">
            ← Menu principal
          </Link>
          <span aria-hidden="true">/</span>
          <span>Singleplayer</span>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--fg-muted)]">Saves</span>
        </nav>

        <div className="mt-6 flex flex-col gap-5 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
              Singleplayer
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">Seus saves</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
              Escolha um save antigo para continuar de onde parou ou crie uma nova carreira do zero.
            </p>
          </div>
          <button
            type="button"
            onClick={() => showSoon("Criar novo save disponível em breve.")}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 text-sm font-medium tracking-[0.01em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
          >
            <span aria-hidden="true" className="font-mono text-base leading-none">+</span>
            Criar novo save
          </button>
        </div>

        <section className="mt-6 grid gap-4 lg:grid-cols-2" aria-label="Slots de save">
          <article className="relative overflow-hidden border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--accent)] lg:col-span-2">
            <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)]" />
            <div className="p-5 sm:p-6 lg:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--fg-subtle)]">Slot 01</span>
                <span className="inline-flex items-center gap-1.5 border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  Em andamento
                </span>
              </div>

              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Meu Campeonato</h2>
                  <p className="mt-1.5 flex items-center gap-2 text-sm text-[var(--fg-muted)]">
                    <span aria-hidden="true" className="inline-block h-3 w-1.5 rounded-sm bg-[#e10600]" />
                    Aurora Racing
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className="hidden h-16 w-16 shrink-0 items-center justify-center border border-[var(--border)] bg-[var(--surface-muted)] font-display text-2xl font-bold italic text-[var(--accent-text)] sm:flex"
                >
                  01
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-px border border-[var(--border)] bg-[var(--border)] sm:grid-cols-4">
                {SAVE_INFO.map((item) => (
                  <div key={item.label} className="bg-[var(--surface-muted)] px-3 py-2.5">
                    <dt className="font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-[var(--fg-subtle)]">{item.label}</dt>
                    <dd className="mt-1 truncate text-sm font-medium text-[var(--fg)]">{item.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => showSoon("Carregar save disponível em breve.")}
                  className="inline-flex h-11 items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 text-sm font-medium tracking-[0.01em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
                >
                  <span aria-hidden="true" className="text-xs">▶</span>
                  Continuar
                </button>
                <button
                  type="button"
                  onClick={() => showSoon("Sobrescrever save disponível em breve.")}
                  className="inline-flex h-11 items-center justify-center border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
                >
                  Sobrescrever
                </button>
              </div>
            </div>
          </article>

          {["02", "03"].map((slot) => (
            <article
              key={slot}
              className="flex min-h-[280px] flex-col border border-dashed border-[var(--border-strong)] bg-[var(--surface)]/60 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--fg-subtle)]">Slot {slot}</span>
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--fg-subtle)]">Vazio</span>
              </div>
              <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                <span
                  aria-hidden="true"
                  className="grid h-12 w-12 place-items-center border border-[var(--border)] bg-[var(--surface)] font-display text-2xl leading-none text-[var(--fg-subtle)]"
                >
                  +
                </span>
                <h2 className="mt-4 font-display text-xl font-semibold tracking-tight text-[var(--fg-muted)]">Novo save</h2>
                <p className="mt-1 max-w-xs text-sm leading-relaxed text-[var(--fg-subtle)]">
                  Comece uma nova carreira com sua própria equipe e temporada.
                </p>
                <button
                  type="button"
                  onClick={() => showSoon("Criar novo save disponível em breve.")}
                  className="mt-5 inline-flex h-10 items-center justify-center border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent-text)]"
                >
                  Criar save
                </button>
              </div>
            </article>
          ))}
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]">
          <span>Prévia da tela de saves — a seleção e criação serão ativadas na próxima etapa.</span>
          <Link href="/hub" className="text-[var(--accent-text)] transition-colors hover:underline">
            ← Voltar ao menu
          </Link>
        </div>
      </main>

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
