"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { AdminUser } from "@/lib/admin";
import MenuHeader from "./MenuHeader";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : ""}`.toUpperCase();
}

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export default function AdminDashboard({
  currentUserId,
  currentUserName,
  currentUserEmail,
  initialUsers,
}: {
  currentUserId: number;
  currentUserName: string;
  currentUserEmail: string;
  initialUsers: AdminUser[];
}) {
  const firstName = currentUserName.split(" ")[0] || currentUserName;
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const stats = useMemo(() => {
    const admins = users.filter((user) => user.role === "admin").length;
    return {
      total: users.length,
      admins,
      common: users.length - admins,
    };
  }, [users]);

  const toggleRole = async (target: AdminUser) => {
    const nextRole = target.role === "admin" ? "user" : "admin";
    setUpdatingId(target.id);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: target.id, role: nextRole }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload.error ?? "Não foi possível atualizar o usuário.");
        return;
      }
      if (Array.isArray(payload.users)) setUsers(payload.users);
      setNotice(
        nextRole === "admin"
          ? `${target.name} agora é administrador.`
          : `${target.name} voltou a ser usuário comum.`,
      );
    } catch {
      setError("Falha de conexão ao atualizar o usuário.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="landing flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)] antialiased">
      <MenuHeader userName={firstName} isAdmin active="admin" />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <nav aria-label="Navegação" className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]">
          <Link href="/hub" className="transition-colors hover:text-[var(--fg)]">
            ← Menu principal
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--fg-muted)]">Admin</span>
        </nav>

        <section className="mt-5 flex flex-col gap-5 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
              Área restrita
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
              Painel administrativo
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
              Gerencie contas, acompanhe o status do sistema e prepare os próximos módulos do AzeiteRacing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)] sm:inline-flex">
              Sessão · <span className="ml-1 text-[var(--fg-muted)]">{currentUserEmail}</span>
            </span>
            <Link
              href="/hub"
              className="inline-flex h-10 items-center justify-center border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              Voltar ao menu
            </Link>
          </div>
        </section>

        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Resumo administrativo">
          <article className="border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">Usuários</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">Total</span>
            </div>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight">{stats.total}</p>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">Contas cadastradas</p>
          </article>
          <article className="border border-[var(--accent-border)] bg-[var(--surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--accent-text)]">Administradores</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight">{stats.admins}</p>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">Acesso ao painel</p>
          </article>
          <article className="border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">Usuários comuns</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">Contas</span>
            </div>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight">{stats.common}</p>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">Sem acesso administrativo</p>
          </article>
          <article className="border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">Banco de dados</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-emerald-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Online
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-bold tracking-tight">OK</p>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">Conexão ativa com o banco</p>
          </article>
        </section>

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="border border-[var(--border)] bg-[var(--surface)]" aria-label="Usuários">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-tight">Usuários</h2>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">Promova ou remova o acesso de administrador das contas.</p>
              </div>
              <Link
                href="/hub"
                className="inline-flex h-8 items-center border border-[var(--border)] px-3 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
              >
                Ver menu
              </Link>
            </div>

            {(error || notice) && (
              <div
                role={error ? "alert" : "status"}
                className={`mx-5 mt-4 border px-3 py-2.5 text-sm ${
                  error
                    ? "border-[var(--live-border)] bg-[var(--live-soft)] text-[var(--live)]"
                    : "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--fg)]"
                }`}
              >
                {error || notice}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--border)] font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]">
                    <th className="px-5 py-3 font-medium">Usuário</th>
                    <th className="px-5 py-3 font-medium">Papel</th>
                    <th className="px-5 py-3 font-medium">Criado em</th>
                    <th className="px-5 py-3 text-right font-medium">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const isSelf = user.id === currentUserId;
                    const locked = isSelf || user.isBootstrapAdmin;
                    const isUpdating = updatingId === user.id;
                    return (
                      <tr key={user.id} className="border-b border-[var(--border)] last:border-b-0">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="grid h-9 w-9 shrink-0 place-items-center border border-[var(--border)] bg-[var(--surface-muted)] font-mono text-[10px] font-medium text-[var(--fg-muted)]"
                            >
                              {initials(user.name)}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="truncate text-sm font-medium text-[var(--fg)]">{user.name}</p>
                                {isSelf && (
                                  <span className="border border-[var(--border)] bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[var(--fg-subtle)]">
                                    Você
                                  </span>
                                )}
                              </div>
                              <p className="truncate text-xs text-[var(--fg-muted)]">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex border px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] ${
                              user.role === "admin"
                                ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]"
                                : "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--fg-muted)]"
                            }`}
                          >
                            {user.role === "admin" ? "Admin" : "Usuário"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-mono text-[11px] text-[var(--fg-muted)]">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => void toggleRole(user)}
                            disabled={locked || isUpdating}
                            title={
                              isSelf
                                ? "Você não pode alterar o seu próprio papel"
                                : user.isBootstrapAdmin
                                  ? "Conta administradora principal"
                                  : undefined
                            }
                            className={`inline-flex h-8 items-center justify-center border px-3 font-mono text-[10px] font-medium uppercase tracking-[0.06em] transition-colors disabled:opacity-55 ${
                              user.role === "admin"
                                ? "border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--live-border)] hover:text-[var(--live)] disabled:hover:border-[var(--border)] disabled:hover:text-[var(--fg-muted)]"
                                : "border-[var(--accent-border)] text-[var(--accent-text)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
                            }`}
                          >
                            {isUpdating ? "Salvando..." : user.role === "admin" ? "Rebaixar" : "Promover admin"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-sm text-[var(--fg-muted)]">
                        Nenhum usuário cadastrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="flex flex-col gap-4">
            <section className="border border-[var(--border)] bg-[var(--surface)] p-5" aria-label="Próximos módulos">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">Em preparação</span>
              <h2 className="mt-2 font-display text-lg font-semibold tracking-tight">Próximos módulos</h2>
              <ul className="mt-4 space-y-3">
                <li className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3 last:border-b-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-[var(--fg)]">Saves</p>
                    <p className="mt-0.5 text-xs text-[var(--fg-muted)]">Gerenciar saves de todos os usuários.</p>
                  </div>
                  <span className="shrink-0 border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-[var(--fg-subtle)]">
                    Em breve
                  </span>
                </li>
                <li className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3 last:border-b-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-[var(--fg)]">Liga Oficial</p>
                    <p className="mt-0.5 text-xs text-[var(--fg-muted)]">Editar equipes, pilotos, calendário e resultados.</p>
                  </div>
                  <span className="shrink-0 border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-[var(--fg-subtle)]">
                    Em breve
                  </span>
                </li>
              </ul>
            </section>

            <section className="border border-[var(--border)] bg-[var(--surface)] p-5" aria-label="Atalhos">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg-subtle)]">Atalhos</span>
              <div className="mt-3 flex flex-col gap-2">
                <Link
                  href="/hub"
                  className="inline-flex h-9 items-center justify-between border border-[var(--border)] px-3 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
                >
                  Menu principal
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/"
                  className="inline-flex h-9 items-center justify-between border border-[var(--border)] px-3 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
                >
                  Ver site público
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </section>
          </aside>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-subtle)]">
          <span>Acesso administrativo protegido por sessão.</span>
          <Link href="/hub" className="text-[var(--accent-text)] transition-colors hover:underline">
            ← Voltar ao menu
          </Link>
        </div>
      </main>
    </div>
  );
}
