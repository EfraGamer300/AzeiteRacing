"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import SiteFooter from "./SiteFooter";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(isRegister ? { name, email, password } : { email, password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error ?? "Não foi possível concluir. Tente novamente.");
        setLoading(false);
        return;
      }
      window.location.href = "/hub";
    } catch {
      setError("Falha de conexão. Tente novamente.");
      setLoading(false);
    }
  };

  return (
    <div className="landing flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)]">
      <header className="border-b border-[var(--border)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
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
          <Link
            href="/"
            className="inline-flex h-9 items-center border border-[var(--border)] px-3 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
          >
            ← Voltar ao início
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">
          <div className="mb-6 space-y-2">
            <span className="inline-flex items-center gap-1.5 border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.06em] text-[var(--accent-text)]">
              {isRegister ? "Nova conta" : "Acesso à conta"}
            </span>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {isRegister ? "Crie sua conta" : "Entre na sua conta"}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
              {isRegister
                ? "Cadastre-se com e-mail e senha para acessar o dashboard, o admin e as corridas."
                : "Use seu e-mail e senha para continuar acompanhando a liga."}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
            {isRegister && (
              <label className="block space-y-1.5">
                <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--fg-muted)]">Nome</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="h-11 w-full px-3 text-sm"
                />
              </label>
            )}

            <label className="block space-y-1.5">
              <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--fg-muted)]">E-mail</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="h-11 w-full px-3 text-sm"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--fg-muted)]">Senha</span>
              <input
                type="password"
                name="password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                minLength={isRegister ? 8 : undefined}
                maxLength={200}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? "Mínimo de 8 caracteres" : "Sua senha"}
                className="h-11 w-full px-3 text-sm"
              />
              {isRegister && <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-subtle)]">Use pelo menos 8 caracteres</span>}
            </label>

            {error && (
              <div role="alert" className="border border-[var(--live-border)] bg-[var(--live-soft)] px-3 py-2 text-sm text-[var(--live)]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-6 text-sm font-medium tracking-[0.01em] text-[var(--accent-fg)] transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Aguarde…" : isRegister ? "Criar conta" : "Entrar"}
            </button>
          </form>

          <p className="mt-4 text-center text-xs leading-6 text-[var(--fg-subtle)]">
            {isRegister ? (
              <>
                Ao criar sua conta, você concorda com os{" "}
                <Link href="/termos" className="font-medium text-[var(--accent-text)] hover:underline">
                  Termos de Uso
                </Link>{" "}
                e a{" "}
                <Link href="/privacidade" className="font-medium text-[var(--accent-text)] hover:underline">
                  Política de Privacidade
                </Link>
                .
              </>
            ) : (
              <>
                Ao entrar, você declara estar ciente dos{" "}
                <Link href="/termos" className="font-medium text-[var(--accent-text)] hover:underline">
                  Termos de Uso
                </Link>{" "}
                e da{" "}
                <Link href="/privacidade" className="font-medium text-[var(--accent-text)] hover:underline">
                  Política de Privacidade
                </Link>
                .
              </>
            )}
          </p>

          <p className="mt-3 text-center text-sm text-[var(--fg-muted)]">
            {isRegister ? "Já tem uma conta?" : "Ainda não tem conta?"}{" "}
            <Link href={isRegister ? "/login" : "/register"} className="font-medium text-[var(--accent-text)] hover:underline">
              {isRegister ? "Entrar" : "Criar conta"}
            </Link>
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
