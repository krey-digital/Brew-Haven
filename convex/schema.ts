import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { category, orderStatus } from "./validators";

export default defineSchema({
  menuItems: defineTable({
    name: v.string(),
    description: v.string(),
    price: v.number(),
    category,
    emoji: v.string(),
    tag: v.optional(v.string()),
    bestseller: v.boolean(),
    available: v.boolean(),
    sort: v.number(),
  }).index("by_sort", ["sort"]),

  customers: defineTable({
    name: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    orderCount: v.number(),
    spent: v.number(),
  }).index("by_phone", ["phone"]),

  orders: defineTable({
    token: v.string(),
    code: v.string(),
    customerId: v.id("customers"),
    amount: v.number(),
    status: orderStatus,
    paymentId: v.string(),
    note: v.optional(v.string()),
    items: v.array(v.object({ name: v.string(), price: v.number(), qty: v.number() })),
  }).index("by_token", ["token"]),

  messages: defineTable({
    name: v.string(),
    email: v.string(),
    message: v.string(),
  }),

  bookings: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    guests: v.number(),
    tableType: v.string(), // "Normal Table - 2 People", "Party - 6-10 People", etc
    date: v.string(), // YYYY-MM-DD format
    time: v.string(), // HH:MM format
    specialRequests: v.optional(v.string()),
    status: v.string(), // "pending", "confirmed", "cancelled"
  }).index("by_date", ["date"]),

  admins: defineTable({
    email: v.string(),
    passwordHash: v.string(),
  }).index("by_email", ["email"]),

  // running number behind order codes like BH-1001
  counters: defineTable({ name: v.string(), value: v.number() }).index("by_name", ["name"]),

  // one-off flags, e.g. "the starter menu has been added"
  settings: defineTable({ key: v.string(), value: v.boolean() }).index("by_key", ["key"]),
});
