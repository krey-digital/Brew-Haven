"use client";

import { useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useCart } from "@/lib/cart";
import type { MenuItem } from "@/lib/types";

function flyToCart(from: HTMLElement, emoji: string) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = [...document.querySelectorAll<HTMLElement>("[data-cart-target]")].find((el) => el.offsetWidth > 0);
  if (!target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const el = document.createElement("span");
  el.className = "fly";
  el.textContent = emoji;
  el.setAttribute("aria-hidden", "true");
  document.body.appendChild(el);
  gsap.set(el, { x: a.left + a.width / 2 - 14, y: a.top + a.height / 2 - 14 });
  gsap.to(el, {
    x: b.left + b.width / 2 - 14,
    y: b.top + b.height / 2 - 14,
    scale: 0.35,
    rotation: 200,
    duration: 0.75,
    ease: "power2.in",
    onComplete: () => el.remove(),
  });
}

export default function AddButton({ item }: { item: MenuItem }) {
  const add = useCart((s) => s.add);
  const ref = useRef<HTMLButtonElement>(null);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function onClick() {
    add({ id: item.id, name: item.name, price: item.price, emoji: item.emoji });
    if (ref.current) flyToCart(ref.current, item.emoji);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1100);
  }

  return (
    <button
      ref={ref}
      type="button"
      className={`add-btn${added ? " is-added" : ""}`}
      onClick={onClick}
      aria-label={`Add ${item.name} to cart`}
    >
      <span aria-hidden="true">{added ? "✓" : "+"}</span>
    </button>
  );
}
