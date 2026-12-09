"use client";

import { useRef } from "react";
import { gsap, useGSAP, NO_REDUCED_MOTION } from "@/lib/gsap";
import { formatPrice, type MenuItem } from "@/lib/types";
import AddButton from "./AddButton";

export default function BestSellers({ items }: { items: MenuItem[] }) {
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      
      // Mobile: pin and scroll horizontally SAME as desktop (320px - 860px)
      mm.add(`(max-width: 860px) and ${NO_REDUCED_MOTION}`, () => {
        const el = root.current!;
        const distance = () => Math.max(0, track.current!.scrollWidth - viewport.current!.clientWidth);
        el.classList.add("is-pinned");

        const slide = gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 35%",
            end: () => `top 35%-=${distance()}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            refreshPriority: 1,
            onUpdate: (self) => {
              if (progress.current) gsap.set(progress.current, { scaleX: self.progress });
            },
          },
        });

        // the cup emoji on each card tilts as the card crosses the screen
        gsap.utils.toArray<HTMLElement>(".best-card .best-emoji").forEach((emoji) => {
          gsap.fromTo(
            emoji,
            { rotate: -14, y: 18 },
            {
              rotate: 14,
              y: -18,
              ease: "none",
              scrollTrigger: {
                trigger: emoji.closest(".best-card"),
                containerAnimation: slide,
                start: "left 95%",
                end: "right 5%",
                scrub: true,
              },
            }
          );
        });

        return () => el.classList.remove("is-pinned");
      });

      // Desktop: pin the section and slide the cards sideways while the page scrolls down
      mm.add(`(min-width: 861px) and ${NO_REDUCED_MOTION}`, () => {
        const el = root.current!;
        const distance = () => Math.max(0, track.current!.scrollWidth - viewport.current!.clientWidth);
        el.classList.add("is-pinned");

        const slide = gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 1,
            onUpdate: (self) => {
              if (progress.current) gsap.set(progress.current, { scaleX: self.progress });
            },
          },
        });

        // the cup emoji on each card tilts as the card crosses the screen
        gsap.utils.toArray<HTMLElement>(".best-card .best-emoji").forEach((emoji) => {
          gsap.fromTo(
            emoji,
            { rotate: -14, y: 18 },
            {
              rotate: 14,
              y: -18,
              ease: "none",
              scrollTrigger: {
                trigger: emoji.closest(".best-card"),
                containerAnimation: slide,
                start: "left 95%",
                end: "right 5%",
                scrub: true,
              },
            }
          );
        });

        return () => el.classList.remove("is-pinned");
      });
    },
    { scope: root, dependencies: [items.length] }
  );

  if (items.length === 0) return null;

  return (
    <section id="best" ref={root} className="best" aria-labelledby="best-title">
      <div ref={viewport} className="best-viewport">
        <div ref={track} className="best-track">
          <div className="best-intro">
            <h2 id="best-title">Best sellers</h2>
            <p>The orders our regulars come back for. Keep scrolling and add what you like.</p>
          </div>
          {items.map((item) => (
            <article key={item.id} className="best-card">
              <span className="best-emoji" aria-hidden="true">
                {item.emoji}
              </span>
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <div className="best-foot">
                <span className="price">{formatPrice(item.price)}</span>
                <AddButton item={item} />
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="best-progress" aria-hidden="true">
        <div ref={progress} />
      </div>
    </section>
  );
}
