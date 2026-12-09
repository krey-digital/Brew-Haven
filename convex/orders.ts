import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { assertSecret } from "./guard";
import { orderStatus } from "./validators";

const shape = (o: Doc<"orders">, c: Doc<"customers"> | null) => ({
  id: o._id,
  code: o.code,
  token: o.token,
  status: o.status,
  amount: o.amount,
  paymentId: o.paymentId,
  note: o.note ?? null,
  createdAt: new Date(o._creationTime).toISOString(),
  customer: { name: c?.name ?? "Unknown", phone: c?.phone ?? "", email: c?.email ?? null },
  items: o.items,
});

export const create = mutation({
  args: {
    secret: v.string(),
    name: v.string(),
    phone: v.string(),
    email: v.union(v.string(), v.null()),
    note: v.union(v.string(), v.null()),
    token: v.string(),
    paymentId: v.string(),
    lines: v.array(v.object({ id: v.id("menuItems"), qty: v.number() })),
  },
  handler: async (ctx, args) => {
    assertSecret(args.secret);

    // merge duplicate ids so one item can't appear twice
    const qtyById = new Map<Id<"menuItems">, number>();
    for (const l of args.lines) {
      if (!Number.isInteger(l.qty) || l.qty < 1 || l.qty > 20) throw new ConvexError({ message: "Check the quantities in your cart." });
      qtyById.set(l.id, (qtyById.get(l.id) ?? 0) + l.qty);
    }
    if (qtyById.size === 0) throw new ConvexError({ message: "Your cart is empty." });

    // prices always come from the database, never from the browser
    const items: { name: string; price: number; qty: number }[] = [];
    let amount = 0;
    for (const [id, qty] of qtyById) {
      const item = await ctx.db.get(id);
      if (!item || !item.available) {
        throw new ConvexError({ message: "Some items in your cart are no longer on the menu. Please review your cart." });
      }
      items.push({ name: item.name, price: item.price, qty });
      amount += item.price * qty;
    }

    // one customer record per phone number
    const email = args.email ?? undefined;
    const existing = await ctx.db.query("customers").withIndex("by_phone", (q) => q.eq("phone", args.phone)).unique();
    let customerId: Id<"customers">;
    if (existing) {
      customerId = existing._id;
      await ctx.db.patch(customerId, {
        name: args.name,
        email: email ?? existing.email,
        orderCount: existing.orderCount + 1,
        spent: existing.spent + amount,
      });
    } else {
      customerId = await ctx.db.insert("customers", { name: args.name, phone: args.phone, email, orderCount: 1, spent: amount });
    }

    // sequential order code: BH-1001, BH-1002, ...
    const counter = await ctx.db.query("counters").withIndex("by_name", (q) => q.eq("name", "orders")).unique();
    const next = (counter?.value ?? 1000) + 1;
    if (counter) await ctx.db.patch(counter._id, { value: next });
    else await ctx.db.insert("counters", { name: "orders", value: next });
    const code = `BH-${next}`;

    await ctx.db.insert("orders", {
      token: args.token,
      code,
      customerId,
      amount,
      status: "Paid",
      paymentId: args.paymentId,
      note: args.note ?? undefined,
      items,
    });
    return { token: args.token, code };
  },
});

export const list = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertSecret(secret);
    const orders = await ctx.db.query("orders").order("desc").take(200);
    const customers = new Map<Id<"customers">, Doc<"customers"> | null>();
    for (const o of orders) {
      if (!customers.has(o.customerId)) customers.set(o.customerId, await ctx.db.get(o.customerId));
    }
    return orders.map((o) => shape(o, customers.get(o.customerId) ?? null));
  },
});

export const byToken = query({
  args: { secret: v.string(), token: v.string() },
  handler: async (ctx, { secret, token }) => {
    assertSecret(secret);
    const order = await ctx.db.query("orders").withIndex("by_token", (q) => q.eq("token", token)).unique();
    if (!order) return null;
    return shape(order, await ctx.db.get(order.customerId));
  },
});

export const setStatus = mutation({
  args: { secret: v.string(), id: v.id("orders"), status: orderStatus },
  handler: async (ctx, { secret, id, status }) => {
    assertSecret(secret);
    if (!(await ctx.db.get(id))) throw new ConvexError({ message: "Order not found." });
    await ctx.db.patch(id, { status });
  },
});
