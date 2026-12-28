import { randomInt } from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { gameMembers, games } from "@/db/schema";
import { ensureAuthTables } from "@/lib/auth";
import type { LeagueSummary } from "@/lib/leagueTypes";

const JOIN_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const JOIN_CODE_LENGTH = 8;

let ready: Promise<void> | null = null;

export function ensureLeagueTables(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      await ensureAuthTables();
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS games (
          id serial PRIMARY KEY,
          mode text NOT NULL,
          owner_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          name text NOT NULL,
          slug text NOT NULL UNIQUE,
          visibility text NOT NULL DEFAULT 'private',
          status text NOT NULL DEFAULT 'draft',
          settings jsonb NOT NULL DEFAULT '{}'::jsonb,
          created_at timestamp NOT NULL DEFAULT now(),
          updated_at timestamp NOT NULL DEFAULT now()
        )
      `);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS game_members (
          id serial PRIMARY KEY,
          game_id integer NOT NULL REFERENCES games(id) ON DELETE CASCADE,
          user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          role text NOT NULL DEFAULT 'member',
          team_id integer,
          status text NOT NULL DEFAULT 'active',
          joined_at timestamp NOT NULL DEFAULT now(),
          UNIQUE (game_id, user_id)
        )
      `);
      await db.execute(
        sql`CREATE INDEX IF NOT EXISTS game_members_user_id_idx ON game_members (user_id)`,
      );
      await db.execute(
        sql`CREATE INDEX IF NOT EXISTS games_owner_id_idx ON games (owner_id)`,
      );
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

function generateJoinCode() {
  let code = "";
  for (let i = 0; i < JOIN_CODE_LENGTH; i += 1) {
    code += JOIN_CODE_ALPHABET[randomInt(JOIN_CODE_ALPHABET.length)];
  }
  return code;
}

function slugify(value: string) {
  const base = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || "liga";
}

async function createUniqueSlug(name: string) {
  const base = slugify(name);
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const suffix = generateJoinCode().toLowerCase().slice(0, 4);
    const candidate = attempt === 0 ? base : `${base}-${suffix}`;
    const existing = await db
      .select({ id: games.id })
      .from(games)
      .where(eq(games.slug, candidate))
      .limit(1);
    if (existing.length === 0) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

function toSummary(
  game: { id: number; name: string; slug: string; settings: Record<string, unknown>; createdAt: Date },
  role: "owner" | "admin" | "member",
  memberCount: number,
): LeagueSummary {
  const inviteCode =
    role === "owner" || role === "admin"
      ? typeof game.settings.joinCode === "string"
        ? game.settings.joinCode
        : undefined
      : undefined;
  return {
    id: game.id,
    name: game.name,
    slug: game.slug,
    role,
    memberCount,
    inviteCode,
    createdAt: game.createdAt.toISOString(),
  };
}

export async function listUserLeagues(userId: number): Promise<LeagueSummary[]> {
  await ensureLeagueTables();
  const memberships = await db
    .select({
      gameId: games.id,
      name: games.name,
      slug: games.slug,
      settings: games.settings,
      createdAt: games.createdAt,
      role: gameMembers.role,
    })
    .from(gameMembers)
    .innerJoin(games, eq(gameMembers.gameId, games.id))
    .where(
      and(
        eq(gameMembers.userId, userId),
        eq(gameMembers.status, "active"),
        eq(games.mode, "league"),
      ),
    )
    .orderBy(desc(games.createdAt));

  if (memberships.length === 0) return [];

  const counts = await db
    .select({
      gameId: gameMembers.gameId,
      total: sql<number>`count(*)::int`,
    })
    .from(gameMembers)
    .where(eq(gameMembers.status, "active"))
    .groupBy(gameMembers.gameId);

  const countByGame = new Map(counts.map((row) => [row.gameId, Number(row.total)]));

  return memberships.map((membership) =>
    toSummary(
      {
        id: membership.gameId,
        name: membership.name,
        slug: membership.slug,
        settings: membership.settings,
        createdAt: membership.createdAt,
      },
      membership.role,
      countByGame.get(membership.gameId) ?? 1,
    ),
  );
}

export async function createLeague(userId: number, name: string): Promise<LeagueSummary> {
  await ensureLeagueTables();
  const slug = await createUniqueSlug(name);
  const inviteCode = generateJoinCode();

  const created = await db.transaction(async (tx) => {
    const [game] = await tx
      .insert(games)
      .values({
        mode: "league",
        ownerId: userId,
        name,
        slug,
        visibility: "private",
        status: "draft",
        settings: {
          joinCode: inviteCode,
          maxMembers: 12,
          pointsSystem: "f1",
          sprint: false,
          allowCustomTeams: true,
        },
      })
      .returning();

    await tx.insert(gameMembers).values({
      gameId: game.id,
      userId,
      role: "owner",
      status: "active",
    });

    return game;
  });

  return toSummary(created, "owner", 1);
}

export async function joinLeagueByCode(
  userId: number,
  rawCode: string,
): Promise<
  | { ok: true; league: LeagueSummary; alreadyMember: boolean }
  | { ok: false; status: number; error: string }
> {
  await ensureLeagueTables();
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { ok: false, status: 400, error: "Informe o código de convite." };
  }

  const [game] = await db
    .select()
    .from(games)
    .where(
      and(
        eq(games.mode, "league"),
        sql`${games.settings}->>'joinCode' = ${code}`,
      ),
    )
    .limit(1);

  if (!game) {
    return { ok: false, status: 404, error: "Código de convite inválido ou liga não encontrada." };
  }
  if (game.status === "finished" || game.status === "archived") {
    return { ok: false, status: 400, error: "Esta liga não está aceitando novos membros." };
  }

  const [existing] = await db
    .select({ id: gameMembers.id, role: gameMembers.role, status: gameMembers.status })
    .from(gameMembers)
    .where(and(eq(gameMembers.gameId, game.id), eq(gameMembers.userId, userId)))
    .limit(1);

  if (existing) {
    if (existing.status === "active") {
      const [{ total }] = await db
        .select({ total: sql<number>`count(*)::int` })
        .from(gameMembers)
        .where(and(eq(gameMembers.gameId, game.id), eq(gameMembers.status, "active")));
      return {
        ok: true,
        alreadyMember: true,
        league: toSummary(game, existing.role, Number(total)),
      };
    }
    await db
      .update(gameMembers)
      .set({ status: "active", role: "member" })
      .where(eq(gameMembers.id, existing.id));
  } else {
    const maxMembers =
      typeof game.settings.maxMembers === "number" ? game.settings.maxMembers : 12;
    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(gameMembers)
      .where(and(eq(gameMembers.gameId, game.id), eq(gameMembers.status, "active")));
    if (Number(total) >= maxMembers) {
      return { ok: false, status: 400, error: "Esta liga já atingiu o limite de membros." };
    }
    await db.insert(gameMembers).values({
      gameId: game.id,
      userId,
      role: "member",
      status: "active",
    });
  }

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(gameMembers)
    .where(and(eq(gameMembers.gameId, game.id), eq(gameMembers.status, "active")));

  const activeExisting = existing?.status === "active" ? existing : null;
  return {
    ok: true,
    alreadyMember: Boolean(activeExisting),
    league: toSummary(game, activeExisting ? activeExisting.role : "member", Number(total)),
  };
}
