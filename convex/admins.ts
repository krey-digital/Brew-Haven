import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { assertSecret } from "./guard";

export const isEmpty = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertSecret(secret);
    return (await ctx.db.query("admins").first()) === null;
  },
});

export const getByEmail = query({
  args: { secret: v.string(), email: v.string() },
  handler: async (ctx, { secret, email }) => {
    assertSecret(secret);
    const admin = await ctx.db.query("admins").withIndex("by_email", (q) => q.eq("email", email)).unique();
    return admin ? { email: admin.email, passwordHash: admin.passwordHash } : null;
  },
});

/** Creates the first admin only. Does nothing if an admin already exists. */
export const insertFirst = mutation({
  args: { secret: v.string(), email: v.string(), passwordHash: v.string() },
  handler: async (ctx, { secret, email, passwordHash }) => {
    assertSecret(secret);
    if ((await ctx.db.query("admins").first()) !== null) return;
    await ctx.db.insert("admins", { email, passwordHash });
  },
});
