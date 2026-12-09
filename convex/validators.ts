import { v } from "convex/values";

export const category = v.union(
  v.literal("Hot"),
  v.literal("Cold"),
  v.literal("Spicy Food"),
  v.literal("Snacks"),
  v.literal("Sweet Treats"),
  v.literal("Kids' Favourites")
);

export const orderStatus = v.union(v.literal("Paid"), v.literal("Preparing"), v.literal("Ready"), v.literal("Delivered"));

export const menuFields = {
  name: v.string(),
  description: v.string(),
  price: v.number(),
  category,
  emoji: v.string(),
  tag: v.union(v.string(), v.null()),
  bestseller: v.boolean(),
  available: v.boolean(),
};
