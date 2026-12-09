import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useSyncExternalStore } from "react";

export type CartLine = { id: string; name: string; price: number; emoji: string; qty: number };

type CartState = {
  lines: CartLine[];
  add: (item: Omit<CartLine, "qty">) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

// The cart lives in localStorage, so it survives a page refresh.
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (item) =>
        set((s) => {
          const found = s.lines.find((l) => l.id === item.id);
          if (found) return { lines: s.lines.map((l) => (l.id === item.id ? { ...l, qty: Math.min(l.qty + 1, 20) } : l)) };
          return { lines: [...s.lines, { ...item, qty: 1 }] };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.id !== id) : s.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, 20) } : l)),
        })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "brew-haven-cart",
      version: 2,
      // carts saved before the move to Convex used numeric ids, so start those fresh
      migrate: () => ({ lines: [] }),
    }
  )
);

/** False on the server and during hydration, true afterwards. Use it to avoid hydration mismatches. */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export function useCartTotals() {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  if (!hydrated) return { count: 0, total: 0, lines: [] as CartLine[], hydrated };
  return {
    count: lines.reduce((n, l) => n + l.qty, 0),
    total: lines.reduce((n, l) => n + l.qty * l.price, 0),
    lines,
    hydrated,
  };
}
