"use client";

import { useState } from "react";
import { CATEGORIES, formatPrice, type Category, type MenuItem } from "@/lib/types";
import { api } from "./api";

type Draft = { name: string; description: string; price: string; category: Category; emoji: string; tag: string; bestseller: boolean; available: boolean };

const blank: Draft = { name: "", description: "", price: "", category: "Hot", emoji: "☕", tag: "", bestseller: false, available: true };
const toDraft = (i: MenuItem): Draft => ({ ...i, price: String(i.price), tag: i.tag ?? "" });
const toPayload = (d: Draft) => ({ ...d, price: Number(d.price), tag: d.tag || null });

function ItemForm({ initial, submitLabel, onSubmit, onCancel }: { initial: Draft; submitLabel: string; onSubmit: (d: Draft) => Promise<void>; onCancel?: () => void }) {
  const [d, setD] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSubmit(d);
      if (!onCancel) setD(blank);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
    setBusy(false);
  }

  return (
    <form className="item-form" onSubmit={submit}>
      <label>
        Name
        <input value={d.name} onChange={(e) => set("name", e.target.value)} required />
      </label>
      <label className="wide">
        Description
        <input value={d.description} onChange={(e) => set("description", e.target.value)} />
      </label>
      <label>
        Price (₹)
        <input type="number" min={1} inputMode="numeric" value={d.price} onChange={(e) => set("price", e.target.value)} required />
      </label>
      <label>
        Category
        <select value={d.category} onChange={(e) => set("category", e.target.value as Category)}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Emoji
        <input value={d.emoji} onChange={(e) => set("emoji", e.target.value)} maxLength={8} required />
      </label>
      <label>
        <span>
          Tag <span className="muted">(optional)</span>
        </span>
        <input value={d.tag} onChange={(e) => set("tag", e.target.value)} maxLength={20} placeholder="Popular" />
      </label>
      <label className="check">
        <input type="checkbox" checked={d.bestseller} onChange={(e) => set("bestseller", e.target.checked)} /> Show in best sellers
      </label>
      <label className="check">
        <input type="checkbox" checked={d.available} onChange={(e) => set("available", e.target.checked)} /> Available to order
      </label>
      {error && (
        <p className="form-error wide" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions wide">
        <button className="btn btn-dark btn-sm" disabled={busy}>
          {busy ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="link-btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default function MenuPanel({ items, reload, onError }: { items: MenuItem[] | null; reload: () => Promise<unknown>; onError: (e: unknown) => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  async function save(id: string | null, d: Draft) {
    const body = JSON.stringify(toPayload(d));
    if (id === null) await api("/api/admin/menu", { method: "POST", body });
    else await api(`/api/admin/menu/${id}`, { method: "PUT", body });
    setEditing(null);
    setAdding(false);
    await reload();
  }

  async function remove(item: MenuItem) {
    if (!window.confirm(`Delete ${item.name} from the menu? Past orders keep their record.`)) return;
    try {
      await api(`/api/admin/menu/${item.id}`, { method: "DELETE" });
      await reload();
    } catch (e) {
      onError(e);
    }
  }

  if (!items) return <p className="muted">Loading menu…</p>;

  return (
    <div>
      <div className="panel-top">
        <p className="muted">{items.length} items. Changes show on the website straight away.</p>
        {!adding && (
          <button className="btn btn-dark btn-sm" onClick={() => setAdding(true)}>
            Add item
          </button>
        )}
      </div>

      {adding && (
        <div className="order">
          <ItemForm initial={blank} submitLabel="Add to menu" onSubmit={(d) => save(null, d)} onCancel={() => setAdding(false)} />
        </div>
      )}

      <div className="order-list">
        {items.map((i) => (
          <article key={i.id} className={`order menu-row${i.available ? "" : " is-off"}`}>
            {editing === i.id ? (
              <ItemForm initial={toDraft(i)} submitLabel="Save changes" onSubmit={(d) => save(i.id, d)} onCancel={() => setEditing(null)} />
            ) : (
              <>
                <span className="cart-emoji" aria-hidden="true">
                  {i.emoji}
                </span>
                <div className="menu-row-info">
                  <b>{i.name}</b>
                  <span className="muted">
                    {i.category} · {formatPrice(i.price)}
                    {i.bestseller ? " · Best seller" : ""}
                    {!i.available ? " · Hidden from customers" : ""}
                  </span>
                </div>
                <div className="menu-row-actions">
                  <button className="link-btn" onClick={() => setEditing(i.id)}>
                    Edit
                  </button>
                  <button className="link-btn danger" onClick={() => remove(i)}>
                    Delete
                  </button>
                </div>
              </>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
