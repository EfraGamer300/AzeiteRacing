"use client";
import { useEffect, useState } from "react";

const STORAGE_KEY = "azeiteracing-cookie-consent";
const COOKIE_NAME = "ar_cookie_consent";
const SHOW_DELAY_MS = 3000;

type ConsentChoice = "accepted" | "rejected";

function readStoredChoice(): ConsentChoice | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as { choice?: ConsentChoice };
      if (parsed.choice === "accepted" || parsed.choice === "rejected") return parsed.choice;
    }
  } catch {
    /* localStorage indisponível; verifica o cookie abaixo */
  }

  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=(accepted|rejected)`));
  return match ? (match[1] as ConsentChoice) : null;
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (readStoredChoice()) return;
    const timer = window.setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const decide = (choice: ConsentChoice) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ choice, decidedAt: new Date().toISOString() }),
      );
    } catch {
      /* segue com o cookie */
    }
    document.cookie = `${COOKIE_NAME}=${choice}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="landing fixed inset-x-4 bottom-4 z-[70] mx-auto max-w-3xl border border-[var(--accent-border)] bg-[var(--surface-elevated)] p-4 text-[var(--fg)] shadow-2xl sm:bottom-6 sm:flex sm:items-center sm:gap-5 sm:p-5"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent-text)]">
            Cookies e privacidade
          </p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
          Usamos cookies essenciais para manter seu login e suas preferências. Cookies opcionais ajudam a melhorar sua
          experiência e só serão ativados com o seu aceite.
        </p>
      </div>
      <div className="mt-4 flex shrink-0 flex-col gap-2 sm:mt-0 sm:flex-row">
        <button
          type="button"
          onClick={() => decide("rejected")}
          className="inline-flex h-10 items-center justify-center border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
        >
          Recusar
        </button>
        <button
          type="button"
          onClick={() => decide("accepted")}
          className="inline-flex h-10 items-center justify-center border border-[var(--accent)] bg-[var(--accent)] px-4 text-xs font-medium uppercase tracking-[0.06em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
        >
          Aceitar cookies
        </button>
      </div>
    </div>
  );
}
