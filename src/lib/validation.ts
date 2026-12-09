import { z } from "zod";
import { CATEGORIES, ORDER_STATUSES } from "./types";

export const orderSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|91)(?=\d{10}$)/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number.")),
  email: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v ? v : null))
    .pipe(z.string().email("Enter a valid email address.").nullable()),
  note: z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v ? v : null)),
  items: z
    .array(z.object({ id: z.string().min(1).max(40), qty: z.number().int().min(1).max(20) }))
    .min(1, "Your cart is empty.")
    .max(40),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  message: z.string().trim().min(5, "Write a short message.").max(1000),
});

export const menuItemSchema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(60),
  description: z.string().trim().max(160).default(""),
  price: z.number().int().min(1, "Enter a price.").max(100000),
  category: z.enum(CATEGORIES),
  emoji: z.string().trim().min(1).max(8).default("☕"),
  tag: z
    .string()
    .trim()
    .max(20)
    .nullish()
    .transform((v) => (v ? v : null)),
  bestseller: z.boolean().default(false),
  available: z.boolean().default(true),
});

export const statusSchema = z.object({ status: z.enum(ORDER_STATUSES) });
export const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(200) });

export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Please check the form and try again.";
