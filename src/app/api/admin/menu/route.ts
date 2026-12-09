import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/auth";
import { createMenuItem, getMenu } from "@/lib/data";
import { firstError, menuItemSchema } from "@/lib/validation";

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  return NextResponse.json({ items: await getMenu(true) });
}

export async function POST(req: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const parsed = menuItemSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  return NextResponse.json({ item: await createMenuItem(parsed.data) }, { status: 201 });
}
