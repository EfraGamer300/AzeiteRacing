import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, ensureAuthTables, hashPassword, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (name.length < 2 || name.length > 80) return NextResponse.json({ error: "Informe seu nome (2 a 80 caracteres)." }, { status: 400 });
    if (!EMAIL_RE.test(email) || email.length > 160) return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
    if (password.length < 8) return NextResponse.json({ error: "A senha deve ter pelo menos 8 caracteres." }, { status: 400 });
    if (password.length > 200) return NextResponse.json({ error: "Senha muito longa." }, { status: 400 });

    await ensureAuthTables();

    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length) return NextResponse.json({ error: "Este e-mail já está cadastrado." }, { status: 409 });

    const passwordHash = await hashPassword(password);
    let user: { id: number; name: string; email: string };
    try {
      [user] = await db.insert(users).values({ name, email, passwordHash }).returning({ id: users.id, name: users.name, email: users.email });
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === "23505") return NextResponse.json({ error: "Este e-mail já está cadastrado." }, { status: 409 });
      throw err;
    }

    const { token, expiresAt } = await createSession(user.id);
    const res = NextResponse.json({ ok: true, user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
    return res;
  } catch (err) {
    console.error("register error", err);
    return NextResponse.json({ error: "Erro interno ao criar a conta." }, { status: 500 });
  }
}
