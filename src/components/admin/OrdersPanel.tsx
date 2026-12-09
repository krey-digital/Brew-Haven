"use client";

import { ORDER_STATUSES, formatPrice, type Order, type OrderStatus } from "@/lib/types";
import { api, when } from "./api";

type Props = { orders: Order[] | null; setOrders: React.Dispatch<React.SetStateAction<Order[] | null>>; onError: (e: unknown) => void };

export default function OrdersPanel({ orders, setOrders, onError }: Props) {
  async function changeStatus(id: string, status: OrderStatus) {
    const previous = orders;
    setOrders((list) => list?.map((o) => (o.id === id ? { ...o, status } : o)) ?? null);
    try {
      await api(`/api/admin/orders/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    } catch (e) {
      setOrders(previous);
      onError(e);
    }
  }

  if (!orders) return <p className="muted">Loading orders…</p>;
  if (orders.length === 0) return <p className="empty-note">No orders yet. New orders appear here on their own.</p>;

  return (
    <div className="order-list">
      {orders.map((o) => (
        <article key={o.id} className="order">
          <div className="order-head">
            <b>{o.code}</b>
            <span>
              {o.customer.name} · <a href={`tel:${o.customer.phone}`}>{o.customer.phone}</a>
            </span>
          </div>
          <p>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
          {o.note && <p className="muted">Note: {o.note}</p>}
          <p className="order-meta">
            Total: {formatPrice(o.amount)} | Payment: {o.paymentId}
            <br />
            Time: {when(o.createdAt)}
          </p>
          <label className="status-label">
            Status
            <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value as OrderStatus)}>
              {ORDER_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </article>
      ))}
    </div>
  );
}
