import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createLeague, listUserLeagues } from "@/lib/leagues";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    return NextResponse.json({ error: "Faça login para continuar." }, { status: 401 });
  }

  try {
    const leagues = await listUserLeagues(user.id);
    return NextResponse.json({ leagues });
  } catch (err) {
    console.error("league list error", err);
    return NextResponse.json({ error: "Não foi possível carregar suas ligas." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    return NextResponse.json({ error: "Faça login para continuar." }, { status: 401 });
  }

  let body: { name?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const name =
    typeof body?.name === "string"
      ? body.name.trim().replace(/\s+/g, " ")
      : "";

  if (name.length < 3 || name.length > 60) {
    return NextResponse.json(
      { error: "O nome da liga deve ter entre 3 e 60 caracteres." },
      { status: 400 },
    );
  }

  try {
    const league = await createLeague(user.id, name);
    return NextResponse.json({ league }, { status: 201 });
  } catch (err) {
    console.error("league create error", err);
    return NextResponse.json({ error: "Não foi possível criar a liga." }, { status: 500 });
  }
}
