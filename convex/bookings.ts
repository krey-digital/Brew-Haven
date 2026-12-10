import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const createBooking = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    guests: v.number(),
    tableType: v.string(),
    date: v.string(),
    time: v.string(),
    specialRequests: v.string(),
  },
  handler: async (ctx, args) => {
    // Validate inputs
    if (!args.name || !args.email || !args.phone) {
      throw new Error("Name, email, and phone are required");
    }

    if (args.guests < 1 || args.guests > 100) {
      throw new Error("Number of guests must be between 1 and 100");
    }

    // Create booking
    const bookingId = await ctx.db.insert("bookings", {
      name: args.name,
      email: args.email,
      phone: args.phone,
      guests: args.guests,
      tableType: args.tableType,
      date: args.date,
      time: args.time,
      specialRequests: args.specialRequests,
      status: "pending",
    });

    return bookingId;
  },
});

export const getBookings = query({
  args: { secret: v.optional(v.string()), date: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.date !== undefined && args.date !== null) {
      return await ctx.db
        .query("bookings")
        .withIndex("by_date", (q) => q.eq("date", args.date!))
        .collect();
    }
    return await ctx.db.query("bookings").collect();
  },
});

export const getBookingById = query({
  args: { id: v.id("bookings"), secret: v.optional(v.string()) },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const updateBookingStatus = mutation({
  args: {
    id: v.id("bookings"),
    status: v.string(),
    secret: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status });
    return await ctx.db.get(args.id);
  },
});

export const deleteBooking = mutation({
  args: { id: v.id("bookings"), secret: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
