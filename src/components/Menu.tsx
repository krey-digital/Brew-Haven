"use client";

import { useRef, useState } from "react";
import { Flip, gsap, ScrollTrigger, useGSAP, NO_REDUCED_MOTION } from "@/lib/gsap";
import { formatPrice, type MenuItem, CATEGORIES } from "@/lib/types";
import AddButton from "./AddButton";

// Define main categories and their subcategories
const MENU_STRUCTURE = {
  "Hot": ["Espresso", "Cappuccino", "Latte", "Americano"],
  "Cold": ["Iced Coffee", "Cold Brew", "Iced Tea", "Mojito"],
  "Spicy Food": ["Samosa", "Tikka", "Curry", "Paneer"],
  "Snacks": ["Fries", "Wings", "Pizza", "Nachos"],
  "Sweet Treats": ["Cake", "Brownie", "Pastry", "Cheesecake"],
  "Kids' Favourites": ["Hot Chocolate", "Smoothie", "Milkshake", "Burger"],
};

const FILTER_ICONS: Record<string, string> = {
  "Hot": "🔥",
  "Cold": "🧊",
  "Spicy Food": "🌶️",
  "Snacks": "🍟",
  "Sweet Treats": "🍪",
  "Kids' Favourites": "🧸",
};

const matches = (item: MenuItem, category: string, subcategory: string | null) => {
  if (category === "All") return true;
  if (item.category !== category) return false;
  if (!subcategory || subcategory === "All") return true;
  // Match by tag or partial name matching
  return item.tag === subcategory || item.name.includes(subcategory);
};

export default function Menu({ items }: { items: MenuItem[] }) {
  const root = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);

  // cards glide into place when the filter changes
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
    { dependencies: [selectedCategory, selectedSubcategory], scope: grid }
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

  function chooseCategory(category: string) {
    if (category === selectedCategory) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flipState.current = Flip.getState(".menu-card");
    }
    setSelectedCategory(category);
    setSelectedSubcategory(null);
  }

  function chooseSubcategory(subcategory: string) {
    if (subcategory === selectedSubcategory) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flipState.current = Flip.getState(".menu-card");
    }
    setSelectedSubcategory(subcategory);
  }

  const subcategories = selectedCategory === "All" ? [] : (MENU_STRUCTURE[selectedCategory as keyof typeof MENU_STRUCTURE] || []);
  const filteredItems = items.filter((item) => matches(item, selectedCategory, selectedSubcategory));

  return (
    <section id="menu" ref={root} className="menu" aria-labelledby="menu-title">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">Discover</p>
          <h2 id="menu-title">Our Menu</h2>
          <p className="muted">Something for every mood — from your first coffee to your last bite.</p>
        </div>

        <div className="menu-layout">
          {/* Left Sidebar with Categories */}
          <aside className="menu-sidebar">
            <div className="category-list">
              <button
                type="button"
                className={`category-btn${selectedCategory === "All" ? " is-active" : ""}`}
                onClick={() => chooseCategory("All")}
                aria-pressed={selectedCategory === "All"}
              >
                <span className="category-icon">✨</span>
                <span className="category-label">All</span>
              </button>

              {CATEGORIES.map((category) => (
                <div key={category} className="category-group">
                  <button
                    type="button"
                    className={`category-btn${selectedCategory === category ? " is-active" : ""}`}
                    onClick={() => chooseCategory(category)}
                    aria-pressed={selectedCategory === category}
                  >
                    <span className="category-icon">{FILTER_ICONS[category] || "🍽️"}</span>
                    <span className="category-label">{category}</span>
                  </button>

                  {/* Subcategories - Show when category is selected */}
                  {selectedCategory === category && subcategories.length > 0 && (
                    <div className="subcategory-list">
                      <button
                        type="button"
                        className={`subcategory-btn${selectedSubcategory === null ? " is-active" : ""}`}
                        onClick={() => chooseSubcategory("")}
                        aria-pressed={selectedSubcategory === null}
                      >
                        All {category}
                      </button>
                      {subcategories.map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          className={`subcategory-btn${selectedSubcategory === sub ? " is-active" : ""}`}
                          onClick={() => chooseSubcategory(sub)}
                          aria-pressed={selectedSubcategory === sub}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="menu-content">
            <div className="menu-header">
              <h3 className="menu-section-title">
                {selectedCategory === "All"
                  ? "All Items"
                  : `${selectedCategory}${selectedSubcategory ? ` - ${selectedSubcategory}` : ""}`}
              </h3>
              <span className="menu-count">({filteredItems.length} items)</span>
            </div>

            <div ref={grid} className="menu-grid">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <article key={item.id} className="menu-card">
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
                ))
              ) : (
                <p className="no-items">No items found in this category.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
