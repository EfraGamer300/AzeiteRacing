"use client";
import { useEffect, useState } from "react";
import {
  COOKIE_CONSENT_EVENT,
  readCookieConsent,
  saveCookieConsent,
  type ConsentChoice,
  type ConsentRecord,
} from "@/lib/cookieConsent";

function formatDecisionDate(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CookieSettingsCard() {
  const [record, setRecord] = useState<ConsentRecord | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setRecord(readCookieConsent());
    setReady(true);

    const handleChange = (event: Event) => {
      const detail = (event as CustomEvent<ConsentRecord>).detail;
      setRecord(detail ?? readCookieConsent());
    };
    window.addEventListener(COOKIE_CONSENT_EVENT, handleChange);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, handleChange);
  }, []);

  const decide = (choice: ConsentChoice) => {
    setRecord(saveCookieConsent(choice));
  };

  const accepted = record?.choice === "accepted";
  const rejected = record?.choice === "rejected";
  const decidedAt = formatDecisionDate(record?.decidedAt);

  return (
    <div className="border border-[var(--border)] bg-[var(--surface-muted)] p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${
                !ready
                  ? "bg-[var(--border-strong)]"
                  : accepted
                    ? "bg-[var(--accent)]"
                    : rejected
                      ? "bg-[var(--live)]"
                      : "bg-[var(--fg-subtle)]"
              }`}
            />
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
              Sua preferência atual
            </p>
          </div>
          <p className="mt-1.5 font-display text-lg font-semibold tracking-tight text-[var(--fg)]">
            {!ready
              ? "Carregando preferência…"
              : accepted
                ? "Cookies opcionais aceitos"
                : rejected
                  ? "Cookies opcionais recusados"
                  : "Preferência ainda não definida"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
            {!ready
              ? "Verificando a escolha salva neste navegador."
              : accepted
                ? "Você autorizou o uso de cookies opcionais e tecnologias semelhantes."
                : rejected
                  ? "Os cookies opcionais permanecem desativados neste navegador."
                  : "O aviso de cookies será exibido após alguns segundos na sua próxima visita."}
            {ready && decidedAt ? ` Registrado em ${decidedAt}.` : ""}
          </p>
          <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]">
            Cookies essenciais permanecem ativos em qualquer opção.
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => decide("rejected")}
            aria-pressed={rejected}
            className={`inline-flex h-10 items-center justify-center border px-4 text-xs font-medium uppercase tracking-[0.06em] transition-colors ${
              rejected
                ? "border-[var(--fg)] bg-[var(--surface)] text-[var(--fg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            }`}
          >
            Recusar opcionais
          </button>
          <button
            type="button"
            onClick={() => decide("accepted")}
            aria-pressed={accepted}
            className={`inline-flex h-10 items-center justify-center border px-4 text-xs font-medium uppercase tracking-[0.06em] transition-colors ${
              accepted
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--accent-border)] bg-[var(--surface)] text-[var(--accent-text)] hover:bg-[var(--accent-soft)]"
            }`}
          >
            Aceitar cookies
          </button>
        </div>
      </div>
    </div>
  );
}
