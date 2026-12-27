import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ensureAuthTables, getCurrentUser, isAdminEmail } from "@/lib/auth";
import { listAdminUsers } from "@/lib/admin";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Faça login para continuar." }, { status: 401 }) };
  }
  if (user.role !== "admin") {
    return { error: NextResponse.json({ error: "Acesso restrito a administradores." }, { status: 403 }) };
  }
  return { user };
}

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const list = await listAdminUsers();
    return NextResponse.json({ users: list });
  } catch (err) {
    console.error("admin users list error", err);
    return NextResponse.json({ error: "Não foi possível carregar os usuários." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  let body: { id?: unknown; role?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const id = typeof body.id === "number" ? body.id : Number(body.id);
  const role = body.role === "admin" || body.role === "user" ? body.role : null;
  if (!Number.isInteger(id) || id <= 0 || !role) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  if (id === auth.user.id && role === "user") {
    return NextResponse.json({ error: "Você não pode remover o seu próprio acesso de administrador." }, { status: 400 });
  }

  try {
    await ensureAuthTables();
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }
    if (role === "user" && isAdminEmail(target.email)) {
      return NextResponse.json(
        { error: "Esta é a conta administradora principal e não pode ser rebaixada." },
        { status: 400 },
      );
    }
    await db.update(users).set({ role }).where(eq(users.id, id));
    const list = await listAdminUsers();
    return NextResponse.json({ ok: true, users: list });
  } catch (err) {
    console.error("admin users update error", err);
    return NextResponse.json({ error: "Não foi possível atualizar o usuário." }, { status: 500 });
  }
}
