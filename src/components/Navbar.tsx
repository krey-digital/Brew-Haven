"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useCartTotals } from "@/lib/cart";

const LINKS = [
  { id: "home", label: "Home" },
  { id: "booking", label: "Book Table" },
  { id: "menu", label: "Menu" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
];

// which page sections light up which nav link
const SECTION_TO_LINK: Record<string, string> = { home: "home", best: "home", menu: "menu", booking: "booking", gallery: "gallery", contact: "contact" };

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { count } = useCartTotals();
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const badge = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // highlight the link for the section in view (same idea as the IntersectionObserver in the original build)
  useEffect(() => {
    if (!isHome) return;
    const sections = Object.keys(SECTION_TO_LINK)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(SECTION_TO_LINK[e.target.id]);
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [isHome]);

  useGSAP(
    () => {
      if (count > 0 && badge.current) {
        gsap.fromTo(badge.current, { scale: 1.7 }, { scale: 1, duration: 0.8, ease: "elastic.out(1, 0.45)" });
      }
    },
    { dependencies: [count] }
  );

  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const cartHref = count > 0 ? "/cart" : isHome ? "#menu" : "/#menu";

  return (
    <header className={`navbar${scrolled ? " is-scrolled" : ""}`}>
      <Link href="/" className="logo">
        Brew Haven
      </Link>
      <nav className="nav-links" aria-label="Main">
        {LINKS.map((l) => {
          const cls = isHome && active === l.id ? "active" : undefined;
          return isHome ? (
            <a key={l.id} href={href(l.id)} className={cls} aria-current={cls ? "true" : undefined}>
              {l.label}
            </a>
          ) : (
            <Link key={l.id} href={href(l.id)}>
              {l.label}
            </Link>
          );
        })}
        {count > 0 || isHome ? (
          cartHref.startsWith("#") ? (
            <a href={cartHref} className="nav-cta" data-cart-target>
              Order Now
            </a>
          ) : (
            <Link href={cartHref} className="nav-cta" data-cart-target>
              Order Now
              <span ref={badge} className="cart-badge" aria-label={`${count} items in cart`}>
                {count}
              </span>
            </Link>
          )
        ) : null}
      </nav>
    </header>
  );
}
