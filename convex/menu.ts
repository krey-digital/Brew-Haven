import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { assertSecret } from "./guard";
import { SEED_MENU } from "./seedData";
import { menuFields } from "./validators";

const shape = (d: Doc<"menuItems">) => ({
  id: d._id,
  name: d.name,
  description: d.description,
  price: d.price,
  category: d.category,
  emoji: d.emoji,
  tag: d.tag ?? null,
  bestseller: d.bestseller,
  available: d.available,
});

export const list = query({
  args: { secret: v.string(), includeUnavailable: v.boolean() },
  handler: async (ctx, { secret, includeUnavailable }) => {
    assertSecret(secret);
    const all = await ctx.db.query("menuItems").withIndex("by_sort").collect();
    const items = (includeUnavailable ? all : all.filter((i) => i.available)).map(shape);

    // First run: tell the website the starter menu hasn't been added yet.
    // (A flag is used so a menu you emptied on purpose never gets refilled.)
    let needsSeed = false;
    if (all.length === 0) {
      const flag = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "menuSeeded")).unique();
      needsSeed = !flag;
    }
    return { items, needsSeed };
  },
});

export const seedOnce = mutation({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    assertSecret(secret);
    const flag = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "menuSeeded")).unique();
    if (flag) return;
    for (const [i, m] of SEED_MENU.entries()) {
      await ctx.db.insert("menuItems", {
        name: m.name,
        description: m.description,
        price: m.price,
        category: m.category,
        emoji: m.emoji,
        ...("tag" in m ? { tag: m.tag } : {}),
        bestseller: "bestseller" in m ? m.bestseller : false,
        available: true,
        sort: i,
      });
    }
    await ctx.db.insert("settings", { key: "menuSeeded", value: true });
  },
});

export const create = mutation({
  args: { secret: v.string(), ...menuFields },
  handler: async (ctx, { secret, tag, ...rest }) => {
    assertSecret(secret);
    const last = await ctx.db.query("menuItems").withIndex("by_sort").order("desc").first();
    const id = await ctx.db.insert("menuItems", { ...rest, ...(tag ? { tag } : {}), sort: (last?.sort ?? -1) + 1 });
    return shape((await ctx.db.get(id))!);
  },
});

export const update = mutation({
  args: { secret: v.string(), id: v.id("menuItems"), ...menuFields },
  handler: async (ctx, { secret, id, tag, ...rest }) => {
    assertSecret(secret);
    if (!(await ctx.db.get(id))) throw new ConvexError({ message: "Item not found." });
    // patching a field with undefined removes it, which is how a tag gets cleared
    await ctx.db.patch(id, { ...rest, tag: tag ?? undefined });
    return shape((await ctx.db.get(id))!);
  },
});

export const remove = mutation({
  args: { secret: v.string(), id: v.id("menuItems") },
  handler: async (ctx, { secret, id }) => {
    assertSecret(secret);
    if (!(await ctx.db.get(id))) throw new ConvexError({ message: "Item not found." });
    await ctx.db.delete(id);
  },
});
