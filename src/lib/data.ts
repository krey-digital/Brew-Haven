import "server-only";
import bcrypt from "bcryptjs";
import { ConvexHttpClient } from "convex/browser";
import { ConvexError } from "convex/values";
import { api } from "../../convex/_generated/api";
import type { Customer, MenuItem, Message, Order, OrderStatus } from "./types";

/**
 * All database access goes through here, on the server only.
 * Every Convex function also needs BACKEND_SECRET, which only this server knows,
 * so nobody can use the database except through this website's own code.
 */

let client: ConvexHttpClient | undefined;
function convex() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL ?? process.env.CONVEX_URL;
  if (!url) throw new Error("NEXT_PUBLIC_CONVEX_URL is not set. Run `npx convex dev` once (see README).");
  return (client ??= new ConvexHttpClient(url));
}

function secret() {
  const s = process.env.BACKEND_SECRET;
  if (!s) throw new Error("BACKEND_SECRET is not set. Run `npm run setup` (see README).");
  return s;
}

/** Errors the visitor can fix (like "item no longer available") */
export class OrderError extends Error {}
/** Something the owner typed wrong, like a missing item */
export class NotFoundError extends Error {}

function messageOf(e: unknown): string | null {
  if (e instanceof ConvexError) {
    const d = e.data as unknown;
    if (typeof d === "string") return d;
    if (d && typeof d === "object" && "message" in d && typeof d.message === "string") return d.message;
  }
  return null;
}

/* ---------- menu ---------- */

export async function getMenu(includeUnavailable = false): Promise<MenuItem[]> {
  const first = await convex().query(api.menu.list, { secret: secret(), includeUnavailable });
  if (!first.needsSeed) return first.items;
  // brand-new database: add the starter menu once, then read it again
  await convex().mutation(api.menu.seedOnce, { secret: secret() });
  return (await convex().query(api.menu.list, { secret: secret(), includeUnavailable })).items;
}

export type MenuInput = Omit<MenuItem, "id">;

export async function createMenuItem(input: MenuInput): Promise<MenuItem> {
  return convex().mutation(api.menu.create, { secret: secret(), ...input });
}

export async function updateMenuItem(id: string, input: MenuInput): Promise<MenuItem | null> {
  try {
    return await convex().mutation(api.menu.update, { secret: secret(), id: id as never, ...input });
  } catch (e) {
    if (messageOf(e) || /ArgumentValidationError|Invalid argument/i.test(String(e))) return null;
    throw e;
  }
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  try {
    await convex().mutation(api.menu.remove, { secret: secret(), id: id as never });
    return true;
  } catch (e) {
    if (messageOf(e) || /ArgumentValidationError|Invalid argument/i.test(String(e))) return false;
    throw e;
  }
}

/* ---------- orders ---------- */

export async function createOrder(input: {
  name: string;
  phone: string;
  email: string | null;
  note: string | null;
  token: string;
  paymentId: string;
  lines: { id: string; qty: number }[];
}): Promise<{ token: string; code: string }> {
  try {
    return await convex().mutation(api.orders.create, {
      secret: secret(),
      name: input.name,
      phone: input.phone,
      email: input.email,
      note: input.note,
      token: input.token,
      paymentId: input.paymentId,
      lines: input.lines.map((l) => ({ id: l.id as never, qty: l.qty })),
    });
  } catch (e) {
    const msg = messageOf(e);
    if (msg) throw new OrderError(msg);
    // a malformed item id is rejected by Convex's argument check
    if (/ArgumentValidationError|Invalid argument/i.test(String(e))) {
      throw new OrderError("Some items in your cart are no longer on the menu. Please review your cart.");
    }
    throw e;
  }
}

export async function listOrders(): Promise<Order[]> {
  return (await convex().query(api.orders.list, { secret: secret() })) as Order[];
}

export async function getOrderByToken(token: string): Promise<Order | null> {
  return (await convex().query(api.orders.byToken, { secret: secret(), token })) as Order | null;
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<boolean> {
  try {
    await convex().mutation(api.orders.setStatus, { secret: secret(), id: id as never, status });
    return true;
  } catch (e) {
    if (messageOf(e) || /ArgumentValidationError|Invalid argument/i.test(String(e))) return false;
    throw e;
  }
}

/* ---------- customers & messages ---------- */

export async function listCustomers(): Promise<Customer[]> {
  return convex().query(api.customers.list, { secret: secret() });
}

export async function createMessage(m: { name: string; email: string; message: string }) {
  await convex().mutation(api.messages.create, { secret: secret(), ...m });
}

export async function listMessages(): Promise<Message[]> {
  return convex().query(api.messages.list, { secret: secret() });
}

/* ---------- bookings ---------- */

export async function createBookingRecord(input: {
  name: string;
  email: string;
  phone: string;
  guests: number;
  tableType: string;
  date: string;
  time: string;
  specialRequests: string;
}): Promise<string> {
  return convex().mutation(api.bookings.createBooking, {
    name: input.name,
    email: input.email,
    phone: input.phone,
    guests: input.guests,
    tableType: input.tableType,
    date: input.date,
    time: input.time,
    specialRequests: input.specialRequests,
  });
}

export async function listBookings(): Promise<any[]> {
  return convex().query(api.bookings.getBookings, { secret: secret() });
}

export async function updateBookingStatus(id: string, status: string): Promise<boolean> {
  try {
    await convex().mutation(api.bookings.updateBookingStatus, { secret: secret(), id: id as never, status });
    return true;
  } catch (e) {
    if (messageOf(e) || /ArgumentValidationError|Invalid argument/i.test(String(e))) return false;
    throw e;
  }
}

export async function deleteBooking(id: string): Promise<boolean> {
  try {
    await convex().mutation(api.bookings.deleteBooking, { secret: secret(), id: id as never });
    return true;
  } catch (e) {
    if (messageOf(e) || /ArgumentValidationError|Invalid argument/i.test(String(e))) return false;
    throw e;
  }
}

/* ---------- admin ---------- */

let seeded: Promise<void> | undefined;

/** First run only: create the owner's account from ADMIN_EMAIL and ADMIN_PASSWORD. */
function ensureAdminSeeded() {
  return (seeded ??= (async () => {
    if (!(await convex().query(api.admins.isEmpty, { secret: secret() }))) return;
    const email = (process.env.ADMIN_EMAIL ?? "admin@brewhaven.com").toLowerCase();
    const password = process.env.ADMIN_PASSWORD ?? "BrewHaven@123";
    if (!process.env.ADMIN_PASSWORD) console.warn("[brew-haven] ADMIN_PASSWORD is not set, using the default. Set it in .env.local.");
    await convex().mutation(api.admins.insertFirst, { secret: secret(), email, passwordHash: bcrypt.hashSync(password, 10) });
  })().catch((e) => {
    seeded = undefined; // try again next time
    throw e;
  }));
}

let DUMMY_HASH: string | undefined;

export async function verifyAdmin(email: string, password: string): Promise<boolean> {
  await ensureAdminSeeded();
  const admin = await convex().query(api.admins.getByEmail, { secret: secret(), email: email.toLowerCase() });
  // compare against a dummy hash when the email is unknown so timing doesn't reveal which emails exist
  const hash = admin?.passwordHash ?? (DUMMY_HASH ??= bcrypt.hashSync("not-a-real-password", 10));
  const ok = bcrypt.compareSync(password, hash);
  return !!admin && ok;
}
