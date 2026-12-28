import { boolean, integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import type { Attrs, CarPerf, CircuitData, GameEvent, ResultRow, SessionStats, SimSettings } from "@/engine/types";

export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  logo: text("logo").notNull().default(""),
  nationality: text("nationality").notNull().default("BR"),
  color: text("color").notNull(),
  color2: text("color2").notNull(),
  perf: jsonb("perf").$type<CarPerf>().notNull(),
  pitEfficiency: integer("pit_efficiency").notNull().default(80),
});

export const drivers = pgTable("drivers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  number: integer("number").notNull(),
  nationality: text("nationality").notNull().default("BR"),
  photo: text("photo").notNull().default(""),
  age: integer("age").notNull().default(25),
  teamId: integer("team_id"),
  role: text("role").$type<"titular" | "reserva" | "livre">().notNull().default("livre"),
  attrs: jsonb("attrs").$type<Attrs>().notNull(),
});

export const circuits = pgTable("circuits", {
  id: serial("id").primaryKey(),
  data: jsonb("data").$type<CircuitData>().notNull(),
});

export const seasons = pgTable("seasons", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  year: integer("year").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const rounds = pgTable("rounds", {
  id: serial("id").primaryKey(),
  seasonId: integer("season_id").notNull(),
  position: integer("position").notNull(),
  circuitId: integer("circuit_id").notNull(),
  date: text("date").notNull(),
  laps: integer("laps").notNull(),
  sprint: boolean("sprint").notNull().default(false),
  sprintLaps: integer("sprint_laps").notNull().default(18),
  weather: text("weather").notNull().default("random"),
});

export const sessions = pgTable(
  "sessions",
  {
    id: serial("id").primaryKey(),
    roundId: integer("round_id").notNull(),
    type: text("type").notNull(),
    status: text("status").$type<"live" | "done">().notNull().default("live"),
    state: jsonb("state"),
    results: jsonb("results").$type<ResultRow[]>(),
    events: jsonb("events").$type<GameEvent[]>(),
    stats: jsonb("stats").$type<SessionStats>(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("session_round_type").on(t.roundId, t.type)],
);

export const settings = pgTable("settings", {
  id: integer("id").primaryKey(),
  data: jsonb("data").$type<SimSettings>().notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<"user" | "admin">().notNull().default("user"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userSessions = pgTable("user_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  mode: text("mode").$type<"team" | "fia" | "league" | "coop" | "multiplayer">().notNull(),
  ownerId: integer("owner_id").notNull(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  visibility: text("visibility").$type<"private" | "public" | "official">().notNull().default("private"),
  status: text("status").$type<"draft" | "active" | "finished" | "archived">().notNull().default("draft"),
  settings: jsonb("settings").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const gameMembers = pgTable(
  "game_members",
  {
    id: serial("id").primaryKey(),
    gameId: integer("game_id").notNull(),
    userId: integer("user_id").notNull(),
    role: text("role").$type<"owner" | "admin" | "member">().notNull().default("member"),
    teamId: integer("team_id"),
    status: text("status").$type<"active" | "invited" | "removed">().notNull().default("active"),
    joinedAt: timestamp("joined_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("game_members_game_user_idx").on(t.gameId, t.userId)],
);
