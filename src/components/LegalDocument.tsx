import Link from "next/link";
import type { ReactNode } from "react";
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_DOCS,
  LEGAL_UPDATED_AT,
  LEGAL_VERSION,
  type LegalDocKey,
} from "@/lib/legal";
import { LegalLink } from "./LegalContent";
import SiteFooter from "./SiteFooter";

export interface LegalSection {
  id: string;
  title: string;
  subtitle?: string;
  content: ReactNode;
}

export interface LegalDocumentProps {
  active: LegalDocKey;
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  readingTime: string;
  intro?: ReactNode;
  sections: LegalSection[];
}

const navLinkClass = (active: boolean) =>
  `inline-flex h-8 items-center border px-3 font-mono text-[10px] font-medium uppercase tracking-[0.08em] transition-colors ${
    active
      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
      : "border-transparent text-[var(--fg-muted)] hover:border-[var(--border)] hover:text-[var(--fg)]"
  }`;

const mobileNavLinkClass = (active: boolean) =>
  `inline-flex h-8 shrink-0 items-center border px-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.08em] transition-colors ${
    active
      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
      : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)]"
  }`;

export default function LegalDocument({
  active,
  number,
  eyebrow,
  title,
  description,
  readingTime,
  intro,
  sections,
}: LegalDocumentProps) {
  return (
    <div className="landing flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)] antialiased">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link className="flex shrink-0 items-center gap-2.5 text-[var(--fg)]" href="/">
            <span
              aria-hidden="true"
              className="relative inline-flex h-7 w-7 items-center justify-center border border-[var(--accent-border)] bg-[var(--accent)]"
            >
              <span className="h-[1px] w-full bg-[var(--accent-fg)]/45" />
              <span className="absolute h-2.5 w-2.5 border border-[var(--accent-fg)] bg-[var(--accent)]" />
              <span className="absolute h-1 w-1 bg-[var(--accent-fg)]" />
            </span>
            <span className="font-display text-sm font-bold uppercase tracking-[0.14em]">
              Azeite<span className="text-[var(--accent-text)]">Racing</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
            <Link href="/" className={navLinkClass(false)}>
              Início
            </Link>
            {LEGAL_DOCS.map((doc) => (
              <Link key={doc.key} href={doc.href} className={navLinkClass(active === doc.key)}>
                {doc.short}
              </Link>
            ))}
          </nav>

          <Link
            href="/hub"
            className="inline-flex h-9 shrink-0 items-center border border-[var(--accent)] bg-[var(--accent)] px-3.5 text-xs font-medium uppercase tracking-[0.06em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
          >
            Jogar
          </Link>
        </div>

        <nav
          aria-label="Navegação móvel"
          className="flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border)] px-4 py-2 md:hidden"
        >
          <Link href="/" className={mobileNavLinkClass(false)}>
            Início
          </Link>
          {LEGAL_DOCS.map((doc) => (
            <Link key={doc.key} href={doc.href} className={mobileNavLinkClass(active === doc.key)}>
              {doc.short}
            </Link>
          ))}
        </nav>
      </header>

      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(700px 280px at 88% 0%, var(--accent-soft), transparent 70%)",
          }}
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-7 sm:px-6 sm:pb-12 lg:px-8 lg:pt-9">
          <nav
            aria-label="Trilha de navegação"
            className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]"
          >
            <Link href="/" className="transition-colors hover:text-[var(--fg)]">
              Início
            </Link>
            <span aria-hidden="true">/</span>
            <span>Central legal</span>
            <span aria-hidden="true">/</span>
            <span className="text-[var(--fg-muted)]">{eyebrow}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
                Documento legal · v{LEGAL_VERSION}
              </span>
              <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.04] tracking-tight text-[var(--fg)] sm:text-5xl lg:text-6xl">
                {title}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
                {description}
              </p>
            </div>

            <div className="hidden flex-col items-end border-l border-[var(--border)] pl-6 lg:flex">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
                Documento
              </span>
              <span className="mt-1 font-display text-7xl font-bold italic leading-none text-[var(--accent-text)]">
                {number}
              </span>
              <span className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
                AzeiteRacing / Legal
              </span>
            </div>
          </div>

          <dl className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--border)] pt-4 font-mono text-[10px] uppercase tracking-[0.08em]">
            <div>
              <dt className="inline text-[var(--fg-subtle)]">Atualizado em </dt>
              <dd className="inline text-[var(--fg-muted)]">{LEGAL_UPDATED_AT}</dd>
            </div>
            <div>
              <dt className="inline text-[var(--fg-subtle)]">Leitura </dt>
              <dd className="inline text-[var(--fg-muted)]">{readingTime}</dd>
            </div>
            <div>
              <dt className="inline text-[var(--fg-subtle)]">Versão </dt>
              <dd className="inline text-[var(--fg-muted)]">{LEGAL_VERSION}</dd>
            </div>
          </dl>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
          <aside className="hidden space-y-4 lg:sticky lg:top-24 lg:block">
            <nav aria-label="Nesta página" className="border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                  Nesta página
                </p>
                <span className="font-mono text-[10px] text-[var(--accent-text)]">
                  {String(sections.length).padStart(2, "0")}
                </span>
              </div>
              <ol className="mt-3 space-y-0.5">
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="group flex gap-2.5 border-l-2 border-transparent py-1.5 pl-2 pr-1 text-xs leading-5 text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
                    >
                      <span className="font-mono text-[9px] text-[var(--fg-subtle)] group-hover:text-[var(--accent-text)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <nav aria-label="Documentos legais" className="border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--fg-subtle)]">
                Central legal
              </p>
              <div className="mt-3 space-y-2">
                {LEGAL_DOCS.map((doc) => {
                  const isActive = doc.key === active;
                  return (
                    <Link
                      key={doc.key}
                      href={doc.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`group block border p-3 transition-colors ${
                        isActive
                          ? "border-[var(--accent-border)] bg-[var(--accent-soft)]"
                          : "border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--accent-text)]">
                          {doc.number}
                        </span>
                        {isActive && (
                          <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
                            Você está aqui
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs font-medium text-[var(--fg)]">{doc.label}</p>
                      <p className="mt-0.5 text-[11px] leading-5 text-[var(--fg-muted)]">{doc.description}</p>
                    </Link>
                  );
                })}
              </div>
            </nav>
          </aside>

          <article className="min-w-0">
            <details className="group mb-4 border border-[var(--border)] bg-[var(--surface)] lg:hidden">
              <summary className="flex list-none items-center justify-between gap-3 px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--fg-muted)] [&::-webkit-details-marker]:hidden">
                <span>Nesta página · {sections.length} seções</span>
                <span
                  aria-hidden="true"
                  className="font-sans text-base leading-none text-[var(--accent-text)] transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <nav aria-label="Nesta página" className="border-t border-[var(--border)] p-2">
                <ol className="space-y-0.5">
                  {sections.map((section, index) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="flex gap-2.5 px-2 py-2 text-xs leading-5 text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
                      >
                        <span className="font-mono text-[9px] text-[var(--fg-subtle)]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </details>

            {intro && <div className="mb-4">{intro}</div>}

            <div className="space-y-4">
              {sections.map((section, index) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-32 border border-[var(--border)] bg-[var(--surface)] lg:scroll-mt-24"
                >
                  <header className="flex items-start gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-6 sm:py-5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center border border-[var(--accent-border)] bg-[var(--accent-soft)] font-mono text-[10px] font-medium text-[var(--accent-text)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--fg)] sm:text-2xl">
                        {section.title}
                      </h2>
                      {section.subtitle && (
                        <p className="mt-0.5 text-xs leading-5 text-[var(--fg-subtle)]">{section.subtitle}</p>
                      )}
                    </div>
                  </header>
                  <div className="space-y-4 px-5 py-5 sm:px-6 sm:py-6">{section.content}</div>
                </section>
              ))}
            </div>

            <section className="mt-4 overflow-hidden border border-[var(--accent-border)] bg-[var(--surface)]">
              <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="absolute inset-y-0 left-0 w-1 bg-[var(--accent)]" />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent-text)]">
                    Dúvidas sobre este documento?
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[var(--fg)]">
                    Fale com a gente.
                  </h2>
                  <p className="mt-1.5 max-w-xl text-sm leading-6 text-[var(--fg-muted)]">
                    Para solicitações relacionadas a privacidade, cookies ou uso da plataforma, envie um e-mail para{" "}
                    <LegalLink href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</LegalLink>.
                  </p>
                </div>
                <a
                  href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 text-sm font-medium tracking-[0.01em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
                >
                  Enviar e-mail
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </section>
          </article>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
