import { NextResponse } from "next/server";
import { createMessage } from "@/lib/data";
import { contactSchema, firstError } from "@/lib/validation";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  await createMessage(parsed.data);
  return NextResponse.json({ ok: true }, { status: 201 });
}
