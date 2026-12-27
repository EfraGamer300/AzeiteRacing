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

export default function MenuHeader({
  userName,
  isAdmin = false,
  active = "menu",
}: {
  userName?: string;
  isAdmin?: boolean;
  active?: "menu" | "admin";
}) {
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

  return (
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

        <nav className="hidden items-center gap-1 sm:flex" aria-label="Navegação principal">
          {isAdmin && (
            <Link
              href="/admin"
              aria-current={active === "admin" ? "page" : undefined}
              className={`inline-flex h-8 items-center border px-3 font-mono text-[10px] font-medium uppercase tracking-[0.08em] transition-colors ${
                active === "admin"
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--accent-border)] text-[var(--accent-text)] hover:bg-[var(--accent-soft)]"
              }`}
            >
              Admin
            </Link>
          )}
          <Link
            href="/hub"
            aria-current={active === "menu" ? "page" : undefined}
            className={`inline-flex h-8 items-center border px-3 font-mono text-[10px] font-medium uppercase tracking-[0.08em] transition-colors ${
              active === "menu"
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            }`}
          >
            Menu
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {userName && (
            <span className="hidden max-w-[180px] truncate font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)] md:inline">
              Olá, {userName}
            </span>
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
  );
}
