import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/data";

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  return NextResponse.json({ orders: await listOrders() });
}
