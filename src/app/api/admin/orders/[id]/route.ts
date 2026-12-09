import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/auth";
import { updateOrderStatus } from "@/lib/data";
import { statusSchema } from "@/lib/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const parsed = statusSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose a valid status." }, { status: 400 });
  const ok = await updateOrderStatus((await params).id, parsed.data.status);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Order not found." }, { status: 404 });
}
