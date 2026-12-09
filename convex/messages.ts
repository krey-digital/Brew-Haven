import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { assertSecret } from "./guard";

export const create = mutation({
  args: { secret: v.string(), name: v.string(), email: v.string(), message: v.string() },
  handler: async (ctx, { secret, ...fields }) => {
    assertSecret(secret);
    await ctx.db.insert("messages", fields);
  },
});

export const list = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertSecret(secret);
    const rows = await ctx.db.query("messages").order("desc").take(200);
    return rows.map((m) => ({
      id: m._id,
      name: m.name,
      email: m.email,
      message: m.message,
      createdAt: new Date(m._creationTime).toISOString(),
    }));
  },
});
