export const CATEGORIES = ["Hot", "Cold", "Spicy Food", "Snacks", "Sweet Treats", "Kids' Favourites"] as const;
export type Category = (typeof CATEGORIES)[number];

export const ORDER_STATUSES = ["Paid", "Preparing", "Ready", "Delivered"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  emoji: string;
  tag: string | null;
  bestseller: boolean;
  available: boolean;
};

export type OrderLine = { name: string; qty: number; price: number };

export type Order = {
  id: string;
  code: string;
  token: string;
  status: OrderStatus;
  amount: number;
  paymentId: string;
  note: string | null;
  createdAt: string;
  customer: { name: string; phone: string; email: string | null };
  items: OrderLine[];
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  createdAt: string;
  orders: number;
  spent: number;
};

export type Message = { id: string; name: string; email: string; message: string; createdAt: string };

export const BOOKING_STATUSES = ["pending", "confirmed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export type Booking = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  guests: number;
  tableType: string;
  date: string;
  time: string;
  specialRequests: string;
  status: BookingStatus;
  _creationTime: number;
};

export const formatPrice = (n: number) => `₹${n.toLocaleString("en-IN")}`;
