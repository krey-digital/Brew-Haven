import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { verifyAdmin } from "@/lib/data";
import { loginSchema } from "@/lib/validation";

// Simple in-memory throttle: 5 failed attempts per IP in 10 minutes.
const attempts = new Map<string, { count: number; first: number }>();
const WINDOW = 10 * 60 * 1000;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && now - entry.first > WINDOW) attempts.delete(ip);
  const current = attempts.get(ip);
  if (current && current.count >= 5) {
    return NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  }

  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !(await verifyAdmin(parsed.data.email, parsed.data.password))) {
    attempts.set(ip, { count: (current?.count ?? 0) + 1, first: current?.first ?? now });
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  attempts.delete(ip);
  await createSession(parsed.data.email.toLowerCase());
  return NextResponse.json({ ok: true });
}
