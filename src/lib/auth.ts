import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { hash as argon2Hash, parseOptions, verify as argon2Verify } from "@node-rs/argon2";
import type { Algorithm, Options, Version } from "@node-rs/argon2";
import { db } from "@/db";
import { users, userSessions } from "@/db/schema";

const scrypt = promisify(scryptCallback) as (password: string, salt: string, keylen: number) => Promise<Buffer>;

export const SESSION_COOKIE = "ar_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

// Contas admin de bootstrap (configuráveis via ADMIN_EMAILS, separadas por vírgula).
const BOOTSTRAP_ADMIN_EMAILS = new Set(
  (process.env.ADMIN_EMAILS ?? "teste@azeiteracing.com")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
);

export function isAdminEmail(email: string): boolean {
  return BOOTSTRAP_ADMIN_EMAILS.has(email.trim().toLowerCase());
}

/**
 * Parâmetros do Argon2id seguindo a recomendação mínima atual da OWASP
 * (Password Storage Cheat Sheet): 19 MiB de memória, 2 iterações e paralelismo 1.
 */
// A biblioteca expõe Algorithm/Version como const enums ambientes, que não podem
// ser acessados como valor com isolatedModules; os valores são fixados abaixo.
const ARGON2ID = 2 as Algorithm; // Algorithm.Argon2id
const ARGON2_VERSION_0X13 = 1 as Version; // Version.V0x13
const ARGON2_MEMORY_COST = 19456; // KiB (19 MiB)
const ARGON2_TIME_COST = 2;
const ARGON2_PARALLELISM = 1;
const ARGON2_OUTPUT_LEN = 32;

export const ARGON2_OPTIONS: Options = {
  algorithm: ARGON2ID,
  version: ARGON2_VERSION_0X13,
  memoryCost: ARGON2_MEMORY_COST,
  timeCost: ARGON2_TIME_COST,
  parallelism: ARGON2_PARALLELISM,
  outputLen: ARGON2_OUTPUT_LEN,
};

const ARGON2_PREFIX = "$argon2id$";

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
}

let ready: Promise<void> | null = null;

/** Cria as tabelas de autenticação caso ainda não existam (seguro para rodar a cada boot). */
export function ensureAuthTables(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS users (
          id serial PRIMARY KEY,
          name text NOT NULL,
          email text NOT NULL UNIQUE,
          password_hash text NOT NULL,
          role text NOT NULL DEFAULT 'user',
          created_at timestamp NOT NULL DEFAULT now()
        )
      `);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS user_sessions (
          id serial PRIMARY KEY,
          user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          token_hash text NOT NULL UNIQUE,
          expires_at timestamp NOT NULL,
          created_at timestamp NOT NULL DEFAULT now()
        )
      `);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS user_sessions_user_id_idx ON user_sessions (user_id)`);
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

export async function hashPassword(password: string): Promise<string> {
  // O @node-rs/argon2 gera um salt aleatório de 16 bytes por hash.
  return argon2Hash(password, ARGON2_OPTIONS);
}

/** Verifica a senha contra Argon2id; mantém fallback para hashes scrypt legados. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (stored.startsWith(ARGON2_PREFIX)) {
    try {
      return await argon2Verify(stored, password);
    } catch {
      return false;
    }
  }
  if (stored.startsWith("scrypt:")) {
    const [algo, salt, hash] = stored.split(":");
    if (algo !== "scrypt" || !salt || !hash) return false;
    try {
      const derived = await scrypt(password, salt, 64);
      const expected = Buffer.from(hash, "hex");
      return expected.length === derived.length && timingSafeEqual(expected, derived);
    } catch {
      return false;
    }
  }
  return false;
}

/** Indica se o hash salvo precisa ser recriado com os parâmetros atuais (ex.: scrypt legado). */
export function needsPasswordRehash(stored: string): boolean {
  if (!stored.startsWith(ARGON2_PREFIX)) return true;
  try {
    const opts = parseOptions(stored);
    return (
      opts.algorithm !== ARGON2ID ||
      opts.memoryCost < ARGON2_MEMORY_COST ||
      opts.timeCost < ARGON2_TIME_COST ||
      opts.parallelism !== ARGON2_PARALLELISM ||
      opts.outputLen < ARGON2_OUTPUT_LEN
    );
  } catch {
    return true;
  }
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(userSessions).values({ userId, tokenHash: hashToken(token), expiresAt });
  return { token, expiresAt };
}

export async function destroySessionToken(token: string) {
  await db.delete(userSessions).where(eq(userSessions.tokenHash, hashToken(token)));
}

export function sessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  await ensureAuthTables();
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      expiresAt: userSessions.expiresAt,
    })
    .from(userSessions)
    .innerJoin(users, eq(userSessions.userId, users.id))
    .where(eq(userSessions.tokenHash, tokenHash))
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt.getTime() <= Date.now()) {
    await db.delete(userSessions).where(eq(userSessions.tokenHash, tokenHash));
    return null;
  }
  let role = row.role;
  if (role !== "admin" && isAdminEmail(row.email)) {
    role = "admin";
    await db.update(users).set({ role: "admin" }).where(eq(users.id, row.id)).catch(() => null);
  }
  return { id: row.id, name: row.name, email: row.email, role };
}
