import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, SESSION_DAYS, createSessionValue } from "@/lib/auth";
import { accessPassword, authSecret } from "@/lib/env";

export async function POST(req: NextRequest) {
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  const expected = accessPassword();
  const secret = authSecret();

  if (!expected || !secret) {
    return NextResponse.json(
      { error: "Server not configured: set ACCESS_PASSWORD and AUTH_SECRET env vars." },
      { status: 500 }
    );
  }
  if (!password || password !== expected) {
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }

  const value = await createSessionValue(secret);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 3600,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
