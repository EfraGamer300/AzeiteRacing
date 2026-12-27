import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { destroySessionToken, ensureAuthTables, SESSION_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await ensureAuthTables();
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (token) await destroySessionToken(token);
  } catch (err) {
    console.error("logout error", err);
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
  return res;
}
