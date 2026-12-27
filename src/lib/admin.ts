import { asc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ensureAuthTables, isAdminEmail } from "@/lib/auth";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
  isBootstrapAdmin: boolean;
}

export async function listAdminUsers(): Promise<AdminUser[]> {
  await ensureAuthTables();
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(asc(users.id));

  return rows.map((row) => {
    const bootstrap = isAdminEmail(row.email);
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: bootstrap ? "admin" : row.role,
      createdAt: row.createdAt.toISOString(),
      isBootstrapAdmin: bootstrap,
    };
  });
}
