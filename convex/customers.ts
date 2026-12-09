import { v } from "convex/values";
import { query } from "./_generated/server";
import { assertSecret } from "./guard";

export const list = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertSecret(secret);
    const rows = await ctx.db.query("customers").order("desc").take(500);
    return rows.map((c) => ({
      id: c._id,
      name: c.name,
      phone: c.phone,
      email: c.email ?? null,
      createdAt: new Date(c._creationTime).toISOString(),
      orders: c.orderCount,
      spent: c.spent,
    }));
  },
});
