import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createSession,
  ensureAuthTables,
  hashPassword,
  needsPasswordRehash,
  SESSION_COOKIE,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (!email || !password) return NextResponse.json({ error: "Informe e-mail e senha." }, { status: 400 });

    await ensureAuthTables();

    const [row] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!row || !(await verifyPassword(password, row.passwordHash))) {
      return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
    }

    // Migração transparente: scrypt legado (ou Argon2id com parâmetros antigos) vira Argon2id OWASP.
    if (needsPasswordRehash(row.passwordHash)) {
      try {
        const passwordHash = await hashPassword(password);
        await db.update(users).set({ passwordHash }).where(eq(users.id, row.id));
      } catch (err) {
        console.error("password rehash error", err);
      }
    }

    const { token, expiresAt } = await createSession(row.id);
    const res = NextResponse.json({ ok: true, user: { id: row.id, name: row.name, email: row.email } });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
    return res;
  } catch (err) {
    console.error("login error", err);
    return NextResponse.json({ error: "Erro interno ao entrar." }, { status: 500 });
  }
}
