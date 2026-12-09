"use client";

import { useRef, useState } from "react";
import { Flip, gsap, ScrollTrigger, useGSAP, NO_REDUCED_MOTION } from "@/lib/gsap";
import { formatPrice, type MenuItem } from "@/lib/types";
import AddButton from "./AddButton";

const FILTERS = [
  { label: "All Items", icon: "✨" },
  { label: "Beverages", icon: "🧋" },
  { label: "Hot", icon: "🔥" },
  { label: "Cold", icon: "🧊" },
  { label: "Spicy Food", icon: "🌶️" },
  { label: "Snacks", icon: "🍟" },
  { label: "Sweet Treats", icon: "🍪" },
  { label: "Kids' Favourites", icon: "🧸" },
];

const matches = (item: MenuItem, filter: string) =>
  filter === "All Items" || (filter === "Beverages" ? item.category === "Hot" || item.category === "Cold" : item.category === filter);

export default function Menu({ items }: { items: MenuItem[] }) {
  const root = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [filter, setFilter] = useState("All Items");

  // cards glide into place when the filter changes (a reaction to the visitor's click)
  useGSAP(
    () => {
      if (!flipState.current) return;
      const state = flipState.current;
      flipState.current = null;
      Flip.from(state, {
        duration: 0.6,
        ease: "power3.inOut",
        absolute: true,
        scale: false,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.5, delay: 0.15 }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.9, duration: 0.3 }),
      });
    },
    { dependencies: [filter], scope: grid }
  );

  // cards arrive in small groups the first time they scroll into view
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(NO_REDUCED_MOTION, () => {
        gsap.set(".menu-card", { autoAlpha: 0 });
        ScrollTrigger.batch(".menu-card", {
          start: "top 92%",
          once: true,
          onEnter: (batch) => gsap.fromTo(batch, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: "power3.out", overwrite: true }),
        });
      });
    },
    { scope: root, dependencies: [items.length] }
  );

  function choose(next: string) {
    if (next === filter) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flipState.current = Flip.getState(".menu-card");
    }
    setFilter(next);
  }

  return (
    <section id="menu" ref={root} className="menu" aria-labelledby="menu-title">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">Discover</p>
          <h2 id="menu-title">Our Menu</h2>
          <p className="muted">Something for every mood — from your first coffee to your last bite.</p>
        </div>

        <div className="filters" role="group" aria-label="Filter menu by category">
          {FILTERS.map((f) => (
            <button key={f.label} type="button" className={`pill${filter === f.label ? " is-active" : ""}`} aria-pressed={filter === f.label} onClick={() => choose(f.label)}>
              <span aria-hidden="true">{f.icon}</span> {f.label}
            </button>
          ))}
        </div>

        <div ref={grid} className="menu-grid">
          {items.map((item) => {
            const show = matches(item, filter);
            return (
              <article key={item.id} className={`menu-card${show ? "" : " is-hidden"}`}>
                {item.tag && <span className="tag">{item.tag}</span>}
                <span className="menu-emoji" aria-hidden="true">
                  {item.emoji}
                </span>
                <h3>{item.name}</h3>
                <p className="muted">{item.description}</p>
                <div className="menu-foot">
                  <span className="price">{formatPrice(item.price)}</span>
                  <AddButton item={item} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
