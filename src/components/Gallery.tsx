"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, NO_REDUCED_MOTION } from "@/lib/gsap";

type Shot = { src: string; alt: string; ratio: string; w: number; h: number };

const COLUMNS: Shot[][] = [
  [
    { src: "/images/gallery-interior.jpg", alt: "A round café table by a tall window with a French press and plants", ratio: "3 / 2", w: 398, h: 222 },
    { src: "/images/gallery-cups.jpg", alt: "Cups of coffee arranged in a circle on a wooden table", ratio: "4 / 5", w: 1400, h: 947 },
  ],
  [
    { src: "/images/gallery-latte-hands.jpg", alt: "Two hands holding a latte with leaf-shaped milk art", ratio: "4 / 5", w: 1344, h: 896 },
    { src: "/images/gallery-counter.jpg", alt: "The café counter with a pastry display and coffee machines", ratio: "3 / 2", w: 398, h: 214 },
  ],
  [
    { src: "/images/gallery-beans.jpg", alt: "A black coffee beside a sack of roasted beans and a wooden scoop", ratio: "4 / 5", w: 1400, h: 934 },
    { src: "/images/gallery-iced.jpg", alt: "An iced latte on a wooden coaster", ratio: "4 / 5", w: 1200, h: 801 },
  ],
];

export default function Gallery() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`(min-width: 861px) and ${NO_REDUCED_MOTION}`, () => {
        // the three columns travel at different speeds
        const speeds = [-50, -130, -20];
        gsap.utils.toArray<HTMLElement>(".g-col").forEach((col, i) => {
          gsap.to(col, {
            y: speeds[i],
            ease: "none",
            scrollTrigger: { trigger: ".gallery-grid", start: "top bottom", end: "bottom top", scrub: true },
          });
        });
      });
      mm.add(NO_REDUCED_MOTION, () => {
        // Keep images at a fixed 1.05x zoom - no animation, just static scale
        gsap.utils.toArray<HTMLElement>(".shot").forEach((shot) => {
          gsap.set(shot.querySelector("img"), { scale: 1.05 });
        });
      });
    },
    { scope: root }
  );

  return (
    <section id="gallery" ref={root} className="gallery" aria-labelledby="gallery-title">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">Inside Brew Haven</p>
          <h2 id="gallery-title">
            Good coffee.
            <br />
            Good moments.
          </h2>
        </div>
        <div className="gallery-grid">
          {COLUMNS.map((col, i) => (
            <div key={i} className="g-col">
              {col.map((s) => (
                <figure key={s.src} className="shot" style={{ aspectRatio: s.ratio }}>
                  <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 860px) 90vw, 360px" />
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
