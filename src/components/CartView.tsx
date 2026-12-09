"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { gsap, useGSAP, NO_REDUCED_MOTION } from "@/lib/gsap";
import { useCart, useCartTotals } from "@/lib/cart";
import { formatPrice } from "@/lib/types";

export default function CartView() {
  const router = useRouter();
  const { lines, total, count, hydrated } = useCartTotals();
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);
  const root = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useGSAP(
    () => {
      if (!hydrated) return;
      const mm = gsap.matchMedia();
      mm.add(NO_REDUCED_MOTION, () => {
        gsap.from(".cart-line", { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.07, ease: "power3.out", clearProps: "all" });
      });
    },
    { scope: root, dependencies: [hydrated] }
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"),
          phone: f.get("phone"),
          email: f.get("email"),
          note: f.get("note"),
          items: lines.map((l) => ({ id: l.id, qty: l.qty })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "We couldn't place your order.");
      clear();
      router.push(`/order/${json.token}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't place your order.");
      setBusy(false);
    }
  }

  if (!hydrated) return <div className="container page-pad" aria-busy="true" />;

  if (lines.length === 0) {
    return (
      <div className="container page-pad empty">
        <span aria-hidden="true">🫖</span>
        <h1>Your cart is empty</h1>
        <p className="muted">Pick something from the menu and it will show up here.</p>
        <Link href="/#menu" className="btn btn-dark">
          Browse the menu
        </Link>
      </div>
    );
  }

  return (
    <div ref={root} className="container page-pad cart-layout">
      <div>
        <h1 className="page-title">Your cart</h1>
        <ul className="cart-lines">
          {lines.map((l) => (
            <li key={l.id} className="cart-line">
              <span className="cart-emoji" aria-hidden="true">
                {l.emoji}
              </span>
              <div className="cart-info">
                <strong>{l.name}</strong>
                <span className="muted">{formatPrice(l.price)} each</span>
              </div>
              <div className="stepper" role="group" aria-label={`Quantity of ${l.name}`}>
                <button type="button" onClick={() => setQty(l.id, l.qty - 1)} aria-label={`Remove one ${l.name}`}>
                  −
                </button>
                <output>{l.qty}</output>
                <button type="button" onClick={() => setQty(l.id, l.qty + 1)} aria-label={`Add one more ${l.name}`}>
                  +
                </button>
              </div>
              <span className="cart-sum">{formatPrice(l.price * l.qty)}</span>
              <button type="button" className="link-btn" onClick={() => remove(l.id)} aria-label={`Remove ${l.name} from cart`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
        <Link href="/#menu" className="back-link">
          ← Add more items
        </Link>
      </div>

      <form className="card checkout" onSubmit={onSubmit} noValidate>
        <h2>Place your order</h2>
        <div className="total-row">
          <span>
            Total bill <span className="muted">({count} {count === 1 ? "item" : "items"})</span>
          </span>
          <strong>{formatPrice(total)}</strong>
        </div>
        <label>
          Your name
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          Mobile number
          <input name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" required />
        </label>
        <label>
          <span>
            Email <span className="muted">(optional)</span>
          </span>
          <input name="email" type="email" autoComplete="email" />
        </label>
        <label>
          <span>
            Note for the kitchen <span className="muted">(optional)</span>
          </span>
          <textarea name="note" rows={2} />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-dark btn-block" disabled={busy}>
          {busy ? "Placing order…" : `Place order · ${formatPrice(total)}`}
        </button>
        <p className="fine-print muted">Demo checkout: no payment is taken. Online payment can be added later.</p>
      </form>
    </div>
  );
}
