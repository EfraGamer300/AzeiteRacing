import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { joinLeagueByCode } from "@/lib/leagues";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    return NextResponse.json({ error: "Faça login para continuar." }, { status: 401 });
  }

  let body: { code?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const code = typeof body?.code === "string" ? body.code.trim().toUpperCase() : "";
  if (!code) {
    return NextResponse.json({ error: "Informe o código de convite." }, { status: 400 });
  }
  if (code.length > 16) {
    return NextResponse.json({ error: "Código de convite inválido." }, { status: 400 });
  }

  try {
    const result = await joinLeagueByCode(user.id, code);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ league: result.league, alreadyMember: result.alreadyMember });
  } catch (err) {
    console.error("league join error", err);
    return NextResponse.json({ error: "Não foi possível entrar na liga." }, { status: 500 });
  }
}
