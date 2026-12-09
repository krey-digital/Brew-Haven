"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, NO_REDUCED_MOTION } from "@/lib/gsap";
import { site } from "@/lib/site";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(NO_REDUCED_MOTION, () => {
        // 1. the one page-load moment: headline rises out of its masks, the photo opens up
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
        // elements that only move (no fade) must be visible before their from-state is applied
        gsap.set(".hero-line > span, .hero-photo", { autoAlpha: 1 });
        tl.fromTo(".hero-circle", { scale: 0.3 }, { scale: 1, duration: 1.6, ease: "power3.out" }, 0)
          .fromTo("[data-hero='eyebrow']", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 0.15)
          .fromTo(".hero-line > span", { yPercent: 115 }, { yPercent: 0, duration: 1.15, stagger: 0.12 }, 0.25)
          .fromTo(
            ".hero-photo",
            { clipPath: "inset(100% 0% 0% 0% round 28px)" },
            { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.3, ease: "power3.inOut" },
            0.35
          )
          .fromTo(".hero-photo img", { scale: 1.35 }, { scale: 1, duration: 1.8, ease: "power3.out" }, 0.35)
          .fromTo("[data-hero='sub']", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 0.95)
          .fromTo("[data-hero='cta']", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 1.1);

        // 2. scrolling away from the hero: text, photo and circle drift at different speeds
        const scrub = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hero-text", { yPercent: -14, ease: "none", scrollTrigger: scrub });
        gsap.to(".hero-photo", { yPercent: -10, ease: "none", scrollTrigger: scrub });
        gsap.to(".hero-photo img", { scale: 1.12, ease: "none", scrollTrigger: scrub });
        gsap.to(".hero-circle", { yPercent: 40, rotate: 30, ease: "none", scrollTrigger: scrub });
      });
      // reduced motion: nothing hidden, nothing animated
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-hero]", { autoAlpha: 1 });
        gsap.set(".hero-line > span", { yPercent: 0 });
      });
    },
    { scope: root }
  );

  return (
    <section id="home" ref={root} className="hero">
      <div className="hero-circle" aria-hidden="true" />
      <div className="hero-text">
        <p className="eyebrow" data-hero="eyebrow">
          Your daily cup of happiness
        </p>
        <h1>
          <span className="hero-line">
            <span data-hero>Brewed with</span>
          </span>
          <span className="hero-line">
            <span data-hero>
              <em>Love</em>, Served
            </span>
          </span>
          <span className="hero-line">
            <span data-hero>with Smile.</span>
          </span>
        </h1>
        <p className="hero-sub muted" data-hero="sub">
          {site.tagline}
        </p>
        <a href="#menu" className="btn btn-dark" data-hero="cta">
          Explore Menu <span aria-hidden="true">→</span>
        </a>
      </div>
      <div className="hero-image">
        <div className="hero-photo" data-hero>
          <Image src="/images/hero.jpg" alt="Three hands holding two cappuccinos and an iced coffee together" width={572} height={420} priority sizes="(max-width: 900px) 90vw, 560px" />
        </div>
      </div>
    </section>
  );
}
