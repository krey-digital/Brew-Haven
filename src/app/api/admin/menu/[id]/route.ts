import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/auth";
import { deleteMenuItem, updateMenuItem } from "@/lib/data";
import { firstError, menuItemSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const id = (await params).id;
  const parsed = menuItemSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const item = await updateMenuItem(id, parsed.data);
  return item ? NextResponse.json({ item }) : NextResponse.json({ error: "Item not found." }, { status: 404 });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const ok = await deleteMenuItem((await params).id);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Item not found." }, { status: 404 });
}
