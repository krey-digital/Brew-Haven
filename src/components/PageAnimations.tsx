"use client";

import { useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { initScrollAnimations } from "@/lib/animations";

/**
 * Global scroll animations component
 * Initializes all scroll-triggered animations on page load
 */
export default function PageAnimations() {
  useEffect(() => {
    console.log("🎯 PageAnimations component mounted");
    console.log("🧪 Testing GSAP...", gsap);

    // Test animation to verify GSAP works
    const testEl = document.querySelector(".navbar");
    if (testEl) {
      console.log("✅ Found navbar element, testing GSAP...");
      gsap.set(testEl, { opacity: 1 });
    }

    // Wait for DOM to be fully ready
    const timer = setTimeout(() => {
      console.log("⏱️  DOM ready, calling initScrollAnimations...");
      initScrollAnimations();
    }, 500);

    return () => {
      clearTimeout(timer);
      console.log("🧹 Cleaning up PageAnimations");
    };
  }, []);

  return null;
}
