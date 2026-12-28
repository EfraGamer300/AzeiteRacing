import Link from "next/link";
import { LEGAL_DOCS } from "@/lib/legal";

export default function SiteFooter({ meta }: { meta?: string }) {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center border border-[var(--accent-border)] bg-[var(--accent)]"
          >
            <span className="h-[1px] w-full bg-[var(--accent-fg)]/45" />
            <span className="absolute h-2.5 w-2.5 border border-[var(--accent-fg)] bg-[var(--accent)]" />
            <span className="absolute h-1 w-1 bg-[var(--accent-fg)]" />
          </span>
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[var(--fg)]">
              Azeite<span className="text-[var(--accent-text)]">Racing</span>
            </p>
            <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
              Simulador de corrida
            </p>
          </div>
        </div>

        <nav
          aria-label="Documentos legais"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]"
        >
          {LEGAL_DOCS.map((doc) => (
            <Link
              key={doc.key}
              href={doc.href}
              className="transition-colors hover:text-[var(--fg)]"
            >
              {doc.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--fg-subtle)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} AzeiteRacing · Todos os direitos reservados</span>
          <span>{meta ?? "Feito para quem vive a pista."}</span>
        </div>
      </div>
    </footer>
  );
}
