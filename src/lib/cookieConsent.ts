"use client";

export type ConsentChoice = "accepted" | "rejected";

export interface ConsentRecord {
  choice: ConsentChoice;
  decidedAt?: string;
}

export const COOKIE_CONSENT_STORAGE_KEY = "azeiteracing-cookie-consent";
export const COOKIE_CONSENT_COOKIE_NAME = "ar_cookie_consent";
export const COOKIE_CONSENT_EVENT = "azeiteracing:cookie-consent-change";
export const COOKIE_CONSENT_OPEN_EVENT = "azeiteracing:cookie-preferences";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

function isChoice(value: unknown): value is ConsentChoice {
  return value === "accepted" || value === "rejected";
}

export function readCookieConsent(): ConsentRecord | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as { choice?: unknown; decidedAt?: unknown };
      if (isChoice(parsed.choice)) {
        return {
          choice: parsed.choice,
          decidedAt: typeof parsed.decidedAt === "string" ? parsed.decidedAt : undefined,
        };
      }
    }
  } catch {
    /* localStorage indisponível; tenta o cookie abaixo */
  }

  const match = document.cookie.match(
    new RegExp(`(?:^|; )${COOKIE_CONSENT_COOKIE_NAME}=(accepted|rejected)`),
  );
  return match && isChoice(match[1]) ? { choice: match[1] } : null;
}

export function saveCookieConsent(choice: ConsentChoice): ConsentRecord {
  const record: ConsentRecord = { choice, decidedAt: new Date().toISOString() };

  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    /* segue apenas com o cookie */
  }

  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${COOKIE_CONSENT_COOKIE_NAME}=${choice}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; samesite=lax${secure}`;
  window.dispatchEvent(new CustomEvent<ConsentRecord>(COOKIE_CONSENT_EVENT, { detail: record }));
  return record;
}

export function requestCookiePreferences() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(COOKIE_CONSENT_OPEN_EVENT));
}
