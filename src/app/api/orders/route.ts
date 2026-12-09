import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createOrder, OrderError } from "@/lib/data";
import { firstError, orderSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });

  const { name, phone, email, note, items } = parsed.data;
  try {
    const order = await createOrder({
      name,
      phone,
      email,
      note,
      // generated here, on the server: the token is the private link to the confirmation page
      token: crypto.randomBytes(8).toString("hex"),
      paymentId: `DEMO-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      lines: items,
    });
    return NextResponse.json(order, { status: 201 });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "We couldn't place your order. Please try again." }, { status: 500 });
  }
}
