"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartTotals } from "@/lib/cart";
import { formatPrice } from "@/lib/types";

/** Phones hide the navbar button, so a bar at the bottom keeps the cart one tap away. */
export default function CartBar() {
  const pathname = usePathname();
  const { count, total } = useCartTotals();
  if (count === 0 || pathname.startsWith("/cart") || pathname.startsWith("/order")) return null;
  return (
    <Link href="/cart" className="cart-bar" data-cart-target>
      <span>
        View cart · {count} {count === 1 ? "item" : "items"}
      </span>
      <strong>{formatPrice(total)}</strong>
    </Link>
  );
}
