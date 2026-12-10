"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Booking, Customer, MenuItem, Message, Order } from "@/lib/types";
import { AuthError, api } from "./api";
import BookingsAdmin from "./BookingsAdmin";
import CustomersPanel from "./CustomersPanel";
import MenuPanel from "./MenuPanel";
import MessagesPanel from "./MessagesPanel";
import OrdersPanel from "./OrdersPanel";

const TABS = [
  { id: "orders", label: "Orders" },
  { id: "bookings", label: "Bookings" },
  { id: "menu", label: "Menu" },
  { id: "customers", label: "Customers" },
  { id: "messages", label: "Messages" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function AdminDashboard({ email }: { email: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [menu, setMenu] = useState<MenuItem[] | null>(null);
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [error, setError] = useState("");

  const handle = useCallback(
    (e: unknown) => {
      if (e instanceof AuthError) router.replace("/admin/login");
      else setError(e instanceof Error ? e.message : "Something went wrong.");
    },
    [router]
  );

  const loadOrders = useCallback(() => api<{ orders: Order[] }>("/api/admin/orders").then((r) => setOrders(r.orders)).catch(handle), [handle]);
  const loadMenu = useCallback(() => api<{ items: MenuItem[] }>("/api/admin/menu").then((r) => setMenu(r.items)).catch(handle), [handle]);
  const loadBookings = useCallback(() => api<{ bookings: Booking[] }>("/api/admin/bookings").then((r) => setBookings(r.bookings)).catch(handle), [handle]);

  // load the active tab, and keep orders fresh while the owner is watching them
  useEffect(() => {
    setError("");
    if (tab === "orders") {
      loadOrders();
      const t = setInterval(loadOrders, 15000);
      return () => clearInterval(t);
    }
    if (tab === "bookings") {
      loadBookings();
      const t = setInterval(loadBookings, 15000);
      return () => clearInterval(t);
    }
    if (tab === "menu") loadMenu();
    if (tab === "customers") api<{ customers: Customer[] }>("/api/admin/customers").then((r) => setCustomers(r.customers)).catch(handle);
    if (tab === "messages") api<{ messages: Message[] }>("/api/admin/messages").then((r) => setMessages(r.messages)).catch(handle);
  }, [tab, loadOrders, loadBookings, loadMenu, handle]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  return (
    <div className="admin">
      <header className="admin-bar">
        <div>
          <p className="logo">Brew Haven</p>
          <p className="muted admin-sub">Signed in as {email}</p>
        </div>
        <div className="admin-actions">
          <a href="/" className="link-btn">
            View website
          </a>
          <button type="button" className="btn btn-dark btn-sm" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <div className="tabs" role="tablist" aria-label="Admin sections">
        {TABS.map((t) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls="admin-panel" className={tab === t.id ? "is-active" : ""} onClick={() => setTab(t.id)}>
            {t.label}
            {t.id === "orders" && orders ? ` (${orders.length})` : ""}
            {t.id === "bookings" && bookings ? ` (${bookings.length})` : ""}
          </button>
        ))}
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div id="admin-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "orders" && <OrdersPanel orders={orders} setOrders={setOrders} onError={handle} />}
        {tab === "bookings" && <BookingsAdmin bookings={bookings} setBookings={setBookings} onError={handle} />}
        {tab === "menu" && <MenuPanel items={menu} reload={loadMenu} onError={handle} />}
        {tab === "customers" && <CustomersPanel customers={customers} />}
        {tab === "messages" && <MessagesPanel messages={messages} />}
      </div>
    </div>
  );
}
