import Link from "next/link";
import type { ReactNode } from "react";

export function LegalLink({
  href,
  children,
  external = false,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
}) {
  const className =
    "font-medium text-[var(--accent-text)] underline decoration-[var(--accent-border)] underline-offset-2 transition-colors hover:text-[var(--fg)]";
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
    >
      {children}
    </a>
  );
}

export function LegalP({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm leading-7 text-[var(--fg-muted)] [&_strong]:font-semibold [&_strong]:text-[var(--fg)] sm:text-[15px]">
      {children}
    </p>
  );
}

export function LegalList({
  items,
  ordered = false,
}: {
  items: ReactNode[];
  ordered?: boolean;
}) {
  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li
          key={index}
          className="flex gap-3 text-sm leading-7 text-[var(--fg-muted)] [&_strong]:font-semibold [&_strong]:text-[var(--fg)] sm:text-[15px]"
        >
          {ordered ? (
            <span
              aria-hidden="true"
              className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center border border-[var(--accent-border)] bg-[var(--accent-soft)] font-mono text-[9px] font-medium text-[var(--accent-text)]"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          ) : (
            <span aria-hidden="true" className="mt-[11px] h-1.5 w-1.5 shrink-0 bg-[var(--accent)]" />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function LegalCallout({
  title,
  children,
  tone = "accent",
}: {
  title?: string;
  children: ReactNode;
  tone?: "accent" | "neutral";
}) {
  const isAccent = tone === "accent";
  return (
    <div
      className={`border p-4 sm:p-5 ${
        isAccent
          ? "border-[var(--accent-border)] bg-[var(--accent-soft)]"
          : "border-[var(--border)] bg-[var(--surface-muted)]"
      }`}
    >
      <div className="flex gap-3">
        <span
          aria-hidden="true"
          className={`mt-1.5 h-2 w-2 shrink-0 ${isAccent ? "bg-[var(--accent)]" : "bg-[var(--fg-subtle)]"}`}
        />
        <div className="min-w-0 flex-1">
          {title && (
            <p className="font-display text-sm font-semibold tracking-tight text-[var(--fg)]">{title}</p>
          )}
          <div className={`${title ? "mt-1.5" : ""} space-y-2 text-sm leading-7 text-[var(--fg-muted)] [&_strong]:font-semibold [&_strong]:text-[var(--fg)]`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LegalTable({
  columns,
  rows,
  minWidth = "620px",
}: {
  columns: string[];
  rows: ReactNode[][];
  minWidth?: string;
}) {
  return (
    <div className="overflow-x-auto border border-[var(--border)]">
      <table className="w-full border-collapse text-left" style={{ minWidth }}>
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--fg-subtle)]"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-[var(--border)] last:border-b-0">
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={`px-4 py-3 align-top text-sm leading-6 ${
                    cellIndex === 0
                      ? "font-medium text-[var(--fg)]"
                      : "text-[var(--fg-muted)]"
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LegalHighlights({
  items,
}: {
  items: { label: string; title: string; description: string }[];
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="border border-[var(--border)] bg-[var(--surface)] p-4">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent-text)]">
            {item.label}
          </span>
          <p className="mt-2 font-display text-base font-semibold tracking-tight text-[var(--fg)]">
            {item.title}
          </p>
          <p className="mt-1 text-xs leading-6 text-[var(--fg-muted)]">{item.description}</p>
        </div>
      ))}
    </div>
  );
}
