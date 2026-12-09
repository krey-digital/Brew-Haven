"use client";

import { useRef } from "react";
import { gsap, useGSAP, NO_REDUCED_MOTION } from "@/lib/gsap";

/** A tick that draws itself inside a growing circle. */
export default function OrderCheck() {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(NO_REDUCED_MOTION, () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from(".check-bg", { scale: 0, transformOrigin: "50% 50%", duration: 0.7, ease: "back.out(1.6)" })
          .from(".check-tick", { strokeDashoffset: 40, duration: 0.6, ease: "power2.inOut" }, "-=0.15");
      });
    },
    { scope: root }
  );

  return (
    <svg ref={root} viewBox="0 0 96 96" width="96" height="96" role="img" aria-label="Order placed">
      <circle className="check-bg" cx="48" cy="48" r="44" fill="#d45d32" />
      <path className="check-tick" d="M28 49l14 14 27-30" fill="none" stroke="#fffaf4" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" />
    </svg>
  );
}
